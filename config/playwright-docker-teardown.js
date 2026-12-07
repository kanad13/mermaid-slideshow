import { execFileSync } from 'node:child_process';

/** Removes the container that the docker project's web server started, when that project ran. */
export default function removeDockerContainer() {
  if (process.env.PLAYWRIGHT_DOCKER === '1') {
    execFileSync('docker', ['rm', '--force', 'mermaid-slides-test'], {
      stdio: 'ignore',
    });
  }
}
