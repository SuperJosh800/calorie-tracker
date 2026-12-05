/// <reference path="../pb_data/types.d.ts" />

// Diaries are end-to-end encrypted by the app (see src/e2e.ts), so the server only accepts the encrypted form
// ({ v: 1, iv, ct }). This also stops an older app version from uploading a readable copy.
const sealed = '@request.body.data.v = 1 && @request.body.data.ct:isset = true'

migrate(
  (app) => {
    const backups = app.findCollectionByNameOrId('backups')
    const owner = 'user = @request.auth.id'
    backups.createRule = `@request.auth.id != "" && ${owner} && ${sealed}`
    backups.updateRule = `${owner} && (@request.body.user:isset = false || @request.body.user = @request.auth.id) && (@request.body.data:isset = false || (${sealed}))`
    app.save(backups)
  },
  (app) => {
    const backups = app.findCollectionByNameOrId('backups')
    const owner = 'user = @request.auth.id'
    backups.createRule = `@request.auth.id != "" && ${owner}`
    backups.updateRule = `${owner} && (@request.body.user:isset = false || @request.body.user = @request.auth.id)`
    app.save(backups)
  },
)
