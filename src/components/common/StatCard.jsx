import { Card, CardContent, Box, Typography } from '@mui/material';
import { NorthEast, SouthEast } from '@mui/icons-material';
import { tokens } from '../../theme';

// Big number first, plain label underneath — mirrors the "53 / Tasks in progress" tiles.
// variant: "default" (white card) or "dark" / "accent" (light blue highlight card)
const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendLabel,
  variant = 'default',
}) => {
  const inverted = variant === 'dark' || variant === 'accent';
  const mutedColor = inverted ? 'rgba(29,78,137,0.7)' : 'text.secondary';

  return (
    <Card
      sx={{
        height: '100%',
        ...(inverted && { bgcolor: tokens.blue, borderColor: tokens.blue, color: tokens.blueDeep }),
      }}
    >
      <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
          <Typography
            sx={{
              fontSize: { xs: '1.6rem', md: '1.9rem' },
              fontWeight: 500,
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
              fontVariantNumeric: 'tabular-nums',
              wordBreak: 'break-word',
            }}
          >
            {value}
          </Typography>
          {icon && (
            <Box
              sx={{
                display: 'flex',
                color: inverted ? tokens.blueDeep : tokens.ink,
                opacity: 0.7,
                '& svg': { fontSize: 22 },
              }}
            >
              {icon}
            </Box>
          )}
        </Box>

        <Box sx={{ flex: 1 }} />

        <Typography variant="body2" sx={{ mt: 2, color: inverted ? tokens.blueDeep : 'text.primary' }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" sx={{ color: mutedColor, display: 'block', mt: 0.25 }}>
            {subtitle}
          </Typography>
        )}

        {trend !== undefined && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.25,
                fontSize: '0.75rem',
                fontWeight: 600,
                color: trend >= 0 ? 'success.dark' : 'error.main',
              }}
            >
              {trend >= 0 ? <NorthEast sx={{ fontSize: 13 }} /> : <SouthEast sx={{ fontSize: 13 }} />}
              {Math.abs(trend)}%
            </Box>
            {trendLabel && (
              <Typography variant="caption" sx={{ color: mutedColor }}>
                {trendLabel}
              </Typography>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;
