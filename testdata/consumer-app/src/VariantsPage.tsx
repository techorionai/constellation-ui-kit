import { ActionIcon, Alert, Badge, Button, Group, NavLink, Stack, Title } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { ICON_MD, ICON_STROKE_SM } from '@techorionai/constellation-ui-kit';

/** The semantic colors of guideline section 3.2. */
export const SEMANTIC_COLORS = ['constellation', 'green', 'orange', 'red', 'gray', 'violet'];
const VARIANTS = ['filled', 'light', 'subtle', 'outline', 'transparent', 'white'] as const;
const ALERT_VARIANTS = ['filled', 'light', 'outline', 'transparent', 'white'] as const;

/**
 * Integration tests I1 to I3 of issue #9: each variant of each semantic color. The axe rule
 * `color-contrast` checks the text of each item in the two color schemes and in the hover state.
 */
export function VariantsPage() {
  return (
    <Stack>
      <Title order={1}>Variant colors</Title>
      <NavLink href="#variants" label="Active navigation link" active />
      {SEMANTIC_COLORS.map((color) => (
        <Stack key={color} gap="xs">
          <Title order={2}>{color}</Title>
          <Group>
            {VARIANTS.map((variant) => (
              <Badge key={variant} color={color} variant={variant}>
                {color} {variant}
              </Badge>
            ))}
          </Group>
          <Group>
            {VARIANTS.map((variant) => (
              <Button
                key={variant}
                color={color}
                variant={variant}
                data-testid={`button-${color}-${variant}`}
              >
                {color} {variant}
              </Button>
            ))}
          </Group>
          <Group>
            {VARIANTS.map((variant) => (
              <ActionIcon
                key={variant}
                color={color}
                variant={variant}
                aria-label={`${color} ${variant} action`}
              >
                <IconCheck size={ICON_MD} stroke={ICON_STROKE_SM} aria-hidden="true" />
              </ActionIcon>
            ))}
          </Group>
          {ALERT_VARIANTS.map((variant) => (
            <Alert
              key={variant}
              color={color}
              variant={variant}
              title={`${color} ${variant} alert`}
            >
              Alert text
            </Alert>
          ))}
        </Stack>
      ))}
    </Stack>
  );
}
