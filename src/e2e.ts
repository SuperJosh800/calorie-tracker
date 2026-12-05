/*
 * End-to-end encryption for synced diaries.
 *
 * The password never leaves the phone. It is stretched (PBKDF2, salted with the email) into a master secret,
 * which is split into two unrelated values:
 * - a login password, which is all the server ever sees, and
 * - an AES-256-GCM key that encrypts the diary before upload and never leaves the phone.
 * So whoever runs the server can't unlock diaries, and can't work out the key from what it stores or receives.
 * The flip side: a forgotten password can't be reset to recover the copy on the server.
 */

const text = new TextEncoder()
const ITERATIONS = 600_000

/** The encrypted form of a diary, as stored on the server. */
export interface Sealed {
  v: 1
  iv: string
  ct: string
}

export const isSealed = (x: unknown): x is Sealed =>
  !!x && typeof x === 'object' && (x as Sealed).v === 1 && typeof (x as Sealed).ct === 'string' && typeof (x as Sealed).iv === 'string'

function toBase64(bytes: ArrayBuffer | Uint8Array) {
  const b = new Uint8Array(bytes)
  let s = ''
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
  return btoa(s)
}

const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

/** Turns the email and password into the login password for the server and the diary key. */
export async function deriveKeys(email: string, password: string) {
  const material = await crypto.subtle.importKey('raw', text.encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits'])
  const master = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: text.encode(`calorie-tracker:${email.trim().toLowerCase()}`), iterations: ITERATIONS },
    material,
    256,
  )
  const hkdf = await crypto.subtle.importKey('raw', master, 'HKDF', false, ['deriveBits', 'deriveKey'])
  const purpose = (info: string) => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: text.encode(info) })
  const login = await crypto.subtle.deriveBits(purpose('login'), hkdf, 256)
  const key = await crypto.subtle.deriveKey(purpose('diary'), hkdf, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt'])
  return { loginPassword: [...new Uint8Array(login)].map((b) => b.toString(16).padStart(2, '0')).join(''), key }
}

export async function seal(key: CryptoKey, value: unknown): Promise<Sealed> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, text.encode(JSON.stringify(value)))
  return { v: 1, iv: toBase64(iv), ct: toBase64(ct) }
}

/** Decrypts a diary; throws if the key is wrong or the data was changed. */
export async function unseal(key: CryptoKey, sealed: Sealed): Promise<unknown> {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(sealed.iv) }, key, fromBase64(sealed.ct))
  return JSON.parse(new TextDecoder().decode(plain))
}

export const exportKey = async (key: CryptoKey) => toBase64(await crypto.subtle.exportKey('raw', key))
export const importKey = (raw: string) => crypto.subtle.importKey('raw', fromBase64(raw), 'AES-GCM', true, ['encrypt', 'decrypt'])
