# College directory administration

College and approved-domain data is system-managed. `POST /api/v1/admin/colleges` and `POST /api/v1/admin/colleges/:collegeId/domains` require the server-side `ADMIN` role. There is no public role-assignment endpoint and ordinary users cannot create institutions or domains.

The first administrator must be provisioned through a controlled database/deployment process. Production administration must add audit records for each college/domain change, including the administrator, change, and time. Campusly accepts only `IN` institutions in this phase.
