# SIMPUL Kating n8n workflow

`SIMPUL-Kating-Assistant.json` is a separate, read-only text workflow for the SIMPUL backend. It does not replace the existing `GDGOCIPB` workflow.

## Import and activate

1. Sign in to the local n8n instance at `http://localhost:5678`.
2. Import `SIMPUL-Kating-Assistant.json` as a workflow.
3. Open **Google Gemini Chat Model**, select the Gemini credential already configured in n8n, and confirm the model is available to that account.
4. Save and publish the workflow.
5. Test the production webhook at `http://localhost:5678/webhook/simpul-kating-assistant` with a JSON body containing `chatInput`.

The export intentionally contains no credential IDs or secrets. The workflow is inactive until imported, configured, and published.

## Connect the SIMPUL backend

After the webhook test succeeds, set this in `server/.env` and restart the backend:

```env
N8N_CHAT_WEBHOOK_URL=http://localhost:5678/webhook/simpul-kating-assistant
```

The backend sends `body.chatInput` and accepts the text returned by the workflow. The existing workflow URL remains unchanged unless you update this environment variable.

This webhook has no authentication in the local-development export. Keep the n8n instance private; before exposing it beyond localhost, add webhook authentication and configure the backend to send the matching secret header.