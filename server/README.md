# Calorie Tracker backend

Accounts and sync run on [PocketBase](https://pocketbase.io), a single program with logins and a database,
on your own Linux server. [Tailscale](https://tailscale.com) makes it reachable over HTTPS from your own
devices only, without opening any ports on your router.

Each account stores one copy of its diary, weigh-ins, foods and goals. Only the signed-in owner can fetch or
change it (see `pb_migrations/`).

Diaries are end-to-end encrypted. The app turns your password into a login password for the server and a separate
key that never leaves your devices, and encrypts the diary with that key before uploading it (see `src/e2e.ts`).
So whoever runs the server, including the admin dashboard, only sees scrambled data and never your real password.
The server refuses diaries that aren't encrypted. A forgotten password can't be reset to unlock the copy on the
server; the diary is still on the phone, so sign up again and it uploads again.

## Install

On the server:

```sh
curl -fsSL https://raw.githubusercontent.com/SuperJosh800/calorie-tracker/main/server/install.sh | sudo bash
```

This creates a `calorie-backend` user, installs PocketBase in `/opt/calorie-backend`, and runs it as the
`calorie-backend` systemd service, listening only on `127.0.0.1:8090`. Running the same command again updates it
and keeps your data. Update it after pulling new app versions, so the server has the latest rules.

Create the admin login for the dashboard (use your own email and a strong password):

```sh
sudo -u calorie-backend /opt/calorie-backend/pocketbase superuser upsert you@example.com 'a-long-password' \
  --dir=/opt/calorie-backend/pb_data
```

## Make it reachable with Tailscale

1. Install Tailscale on the server and sign in: `curl -fsSL https://tailscale.com/install.sh | sh`, then
   `sudo tailscale up`.
2. Install the Tailscale app on your phone and sign in with the same account.
3. In the [Tailscale admin console](https://login.tailscale.com/admin/dns), turn on **MagicDNS** and
   **HTTPS Certificates**.
4. On the server: `sudo tailscale serve --bg 8090`. It prints the address, like
   `https://joshserver1.tail1234.ts.net`.

Enter that address in the app under **Settings → Account**, then **Create account**. The admin dashboard is at the
same address followed by `/_/`.

Your phone needs Tailscale switched on to sync. When it's off, the app keeps working and syncs next time.

## Look after it

- Status and logs: `systemctl status calorie-backend` and `sudo journalctl -u calorie-backend -f`.
- Backups: everything is in `/opt/calorie-backend/pb_data`. Copy it somewhere else now and then, or use
  **Settings → Backups** in the dashboard.
- Stop sharing: `sudo tailscale serve --https=443 off`.
