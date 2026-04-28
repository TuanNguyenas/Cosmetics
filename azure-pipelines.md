Azure Pipelines
================

This repository includes a simple Azure DevOps pipeline definition in `azure-pipelines.yml`.

What it does
- Builds the backend using the included Maven wrapper (`backend/mvnw`).
- Builds the frontend using npm (`frontend`).
- Publishes two pipeline artifacts: `backend-artifact` (contents of `backend/target`) and `frontend-dist` (contents of `frontend/dist`).

How to use
1. Create a pipeline in Azure DevOps and point it at this repository.
2. Make sure the pipeline uses the `azure-pipelines.yml` file in the repo root.
3. Ensure your repo branch names match the `trigger` (defaults to `main`) or update the YAML.

Notes and customization
- Java version is set to 17. Update `JavaToolInstaller` versionSpec if you need a different JDK.
- Node version is set to 18.x. Adjust `NodeTool` if necessary.
- The pipeline runs on `ubuntu-latest`. Change pool vmImage if your organization requires a different image.
- Tests are skipped for Maven package (-DskipTests). Remove that flag to run tests.
- If your frontend build outputs to a different folder than `frontend/dist`, update the `targetPath` in the `PublishPipelineArtifact` step.

Troubleshooting
- If caching behaves unexpectedly, adjust the cache keys or remove the `Cache@2` steps.
- For Windows-specific build needs (e.g., running `mvnw.cmd`), you can add a Matrix with windows and linux jobs.
