Implementation notes

1. Install new dependencies in backend:

```bash
cd backend
npm install exceljs
```

2. Run SQL migration to add logs and indexes:

```bash
mysql -u root -p < sql/add_logs_and_indexes.sql
```

3. Start server:

```bash
npm start
```

4. Postman collection: import `postman_collection_full.json` and environment variables.

5. Uploads are saved under `backend/uploads/outward` and `backend/uploads/inward`.

