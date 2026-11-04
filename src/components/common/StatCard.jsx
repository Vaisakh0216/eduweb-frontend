import { Card, CardContent, Box, Typography } from '@mui/material';
import { NorthEast, SouthEast } from '@mui/icons-material';

// variant: "default" (white), "dark" (ink highlight card), "accent" (crimson)
const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  color = 'primary',
  trend,
  trendLabel,
  variant = 'default',
}) => {
  const isDark = variant === 'dark';
  const isAccent = variant === 'accent';
  const inverted = isDark || isAccent;

  return (
    <Card
      sx={{
        height: '100%',
        ...(inverted && {
          bgcolor: isDark ? 'secondary.main' : 'primary.main',
          borderColor: 'transparent',
          color: '#fff',
          boxShadow: isDark
            ? '0 10px 30px rgba(21,21,21,0.25)'
            : '0 10px 30px rgba(209,59,83,0.3)',
        }),
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
          <Typography
            variant="body2"
            sx={{ color: inverted ? 'rgba(255,255,255,0.65)' : 'text.secondary', fontWeight: 500 }}
          >
            {title}
          </Typography>
          {icon && (
            <Box
              sx={{
                width: 36,
                height: 36,
                flexShrink: 0,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: inverted ? 'rgba(255,255,255,0.14)' : `${color}.50`,
                color: inverted ? '#fff' : `${color}.main`,
                '& svg': { fontSize: 18 },
              }}
            >
              {icon}
            </Box>
          )}
        </Box>
        <Typography
          sx={{
            mt: 1.5,
            fontSize: '1.65rem',
            fontWeight: 700,
            letterSpacing: '-0.03em',
            lineHeight: 1.15,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </Typography>
        {subtitle && (
          <Typography
            variant="caption"
            sx={{ color: inverted ? 'rgba(255,255,255,0.65)' : 'text.secondary' }}
          >
            {subtitle}
          </Typography>
        )}
        {trend !== undefined && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1.25 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.25,
                px: 1,
                py: 0.25,
                borderRadius: 999,
                fontSize: '0.75rem',
                fontWeight: 600,
                bgcolor: trend >= 0 ? 'success.50' : 'primary.main',
                color: trend >= 0 ? 'success.dark' : '#fff',
              }}
            >
              {trend >= 0 ? <NorthEast sx={{ fontSize: 12 }} /> : <SouthEast sx={{ fontSize: 12 }} />}
              {Math.abs(trend)}%
            </Box>
            {trendLabel && (
              <Typography variant="caption" color="text.secondary">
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
