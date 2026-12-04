import { Alert, Button, Code, CopyButton, Group, List, Text } from '@mantine/core';
import type { Problem } from '../api/problem';
import classes from './components.module.css';

export interface ProblemAlertProps {
  problem: Problem;
  /**
   * Called by the "Try again" button. The button shows only for the status 0, 408, 429, and 500
   * to 599. A retry of another status gives the same error.
   */
  onRetry?: () => void;
}

/** True for a status that a retry can fix (guideline sections 8.3 and 13.2). */
function isRetryable(status: number): boolean {
  return status === 0 || status === 408 || status === 429 || (status >= 500 && status <= 599);
}

/** Shows a `Problem`. It never shows a stack or a raw body. */
export function ProblemAlert({ problem, onRetry }: ProblemAlertProps) {
  const errors = problem.errors ?? [];
  return (
    <Alert color="red" variant="light" title={problem.title} role="alert">
      {problem.detail ? <Text size="sm">{problem.detail}</Text> : null}
      {errors.length > 0 ? (
        <List size="sm" mt="xs">
          {errors.map((error, index) => (
            <List.Item key={`${error.field}-${index}`}>
              <Code>{error.field}</Code> {error.message}
            </List.Item>
          ))}
        </List>
      ) : null}
      {problem.requestId ? (
        <Group gap="xs" mt="xs">
          <Text size="xs" className={classes.requestId}>
            Request ID: <Code>{problem.requestId}</Code>
          </Text>
          <CopyButton value={problem.requestId}>
            {({ copied, copy }) => (
              <Button variant="subtle" size="compact-xs" onClick={copy}>
                {copied ? 'Copied' : 'Copy'}
              </Button>
            )}
          </CopyButton>
        </Group>
      ) : null}
      {onRetry && isRetryable(problem.status) ? (
        <Button variant="default" size="xs" mt="sm" onClick={() => onRetry()}>
          Try again
        </Button>
      ) : null}
    </Alert>
  );
}
