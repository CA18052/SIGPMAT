# SIGPMAT

**0.7.0** · [Releases](https://github.com/CA18052/SIGPMAT/releases) · [Validate an installation](docs/VALIDACION.md#english)

[Español](README.md) · [Demo](https://sigpmat-demo.onrender.com/) · [Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Testing](docs/TESTING.md) · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md#english) · [Credits](AUTHORS.md#english)

SIGPMAT is a Spanish-language application for hospital staff and shift management. It was developed for Software Analysis and Design II at the University of El Salvador, Facultad Multidisciplinaria de Occidente. This academic demonstration uses synthetic data. Do not enter real employee or patient information.

![Spanish sign-in screen for SIGPMAT](docs/img/inicio.jpg)

## Explore the demo

Wait for Render to finish starting the service. On the welcome screen select **Crear cuenta de lectura** to register a visitor account with a fictional identifier. **Turnos** shows shifts and staffing needs. **Reportes y análisis** shows coverage. Visitors cannot change assignments.

AURA can consult application data and prepare proposals for authorized users. The server checks roles and requires confirmation before saving. Its optional external provider may be unavailable. See [AURA and data handling](docs/AURA.md) before enabling it.

## Local development

Install Node.js 24, npm and PostgreSQL 18 with psql. Follow the SQL commands and numbered sequence in [local setup](docs/CONFIGURACION_LOCAL.md) on an empty local cluster. Keep the database owner separate from the application account. The sample data scripts are optional.

From the repository root, run the following in Bash.

```bash
cd backend
test -f .env || cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Save the generated value as JWT_SECRET in backend/.env. Set PGHOST to 127.0.0.1, PGPORT to 5432, PGDATABASE to sigpmat_dev and PGUSER to sigpmat_app. Set PGPASSWORD to the password you created for that role. Leave DATABASE_URL unset for local development. Do not commit secrets.

```bash
npm ci
npm test
npm run dev
```

In a separate terminal from the repository root run the following.

```bash
cd frontend
npm ci
npm test
npm run dev
```

Open http://127.0.0.1:5173. Vite forwards /api to Fastify on port 3001. If login fails, verify the database setup and check that the API is running. The public health endpoint alone does not test PostgreSQL. An empty shift list is normal before seeding data.

## License and attribution

Copyright 2026 Hugo Canizales. Original SIGPMAT code, scripts and documentation are licensed under the [Apache License 2.0](LICENSE). Dependencies retain their own licenses. Distribute both `LICENSE.txt` and `THIRD-PARTY-NOTICES.txt` with the frontend build. See [image and third-party scope](docs/PROVENANCE.md#english).

See the [project record](docs/OPEN_SOURCE.md) for attribution and remaining checks. The demonstration is not validated for clinical use.

## Feedback

For a first contribution, see the [mobile sign-up test](https://github.com/CA18052/SIGPMAT/issues/62). Ask setup questions or share ideas in [Discussions](https://github.com/CA18052/SIGPMAT/discussions).

See the [contributing guide](CONTRIBUTING.md#english), [code of conduct](CODE_OF_CONDUCT.md) and [material inventory](docs/PROVENANCE.md).

See the [proposed improvements](docs/MEJORAS.md), [product direction](docs/EVOLUCION.md) and [existing issues](https://github.com/CA18052/SIGPMAT/issues). Keep private information and security reports out of public forms. Pull requests are welcome under the contributing guide.

For security concerns, read the [security policy](SECURITY.md) before sharing information.
