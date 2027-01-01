import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { EvolutionPoint, ReportPeriod } from '../types';

interface EvolutionChartCardProps {
  period: ReportPeriod;
  averageRate: number;
  points: readonly EvolutionPoint[];
  caption: string;
}

// Gráfico temporal responsivo em SVG (barras na semana/ano e linha+área dia a dia no mês)
export function EvolutionChartCard({
  period,
  averageRate,
  points,
  caption,
}: EvolutionChartCardProps) {
  const { colors } = useTheme();

  const title =
    period === 'week'
      ? 'Evolução da semana'
      : period === 'month'
        ? 'Evolução dia a dia'
        : 'Evolução por mês';

  const renderWeekBars = () => {
    const chartWidth = 326;
    const baselineY = 112;
    const maxBarHeight = 88;
    const barWidth = 30;
    const slotWidth = chartWidth / 7;

    return (
      <Svg width="100%" height={138} viewBox={`0 0 ${chartWidth} 138`}>
        <Line
          x1={0}
          y1={24}
          x2={chartWidth}
          y2={24}
          stroke={colors.border}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <Line
          x1={0}
          y1={68}
          x2={chartWidth}
          y2={68}
          stroke={colors.border}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <Line
          x1={0}
          y1={baselineY}
          x2={chartWidth}
          y2={baselineY}
          stroke={colors.border}
          strokeWidth={1}
        />

        {points.slice(0, 7).map((point, index) => {
          const centerX = slotWidth * index + slotWidth / 2;
          const x = centerX - barWidth / 2;
          const hasData = point.total > 0;
          const barHeight = hasData
            ? Math.max(8, Math.round((point.rate / 100) * maxBarHeight))
            : 4;
          const y = baselineY - barHeight;

          const fill = !hasData
            ? colors.surfaceSubtle
            : point.rate >= 90
              ? colors.success
              : point.rate < 50
                ? colors.danger
                : colors.primary;

          const labelColor = !hasData
            ? colors.textMuted
            : point.rate >= 90
              ? colors.success
              : point.rate < 50
                ? colors.danger
                : colors.textSecondary;

          return (
            <React.Fragment key={point.key}>
              {hasData ? (
                <SvgText
                  x={centerX}
                  y={Math.max(14, y - 6)}
                  textAnchor="middle"
                  fill={labelColor}
                  fontSize={11}
                  fontWeight={point.rate >= 90 || point.rate < 50 ? '700' : '600'}
                >
                  {`${point.rate}%`}
                </SvgText>
              ) : null}
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={6}
                fill={fill}
              />
              <SvgText
                x={centerX}
                y={130}
                textAnchor="middle"
                fill={hasData ? labelColor : colors.textMuted}
                fontSize={11}
                fontWeight={point.rate >= 90 || point.rate < 50 ? '600' : '500'}
              >
                {point.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    );
  };

  const renderMonthLine = () => {
    const chartWidth = 326;
    const leftX = 36;
    const rightX = 318;
    const topY = 14;
    const bottomY = 102;
    const plotHeight = bottomY - topY;
    const avgY = bottomY - Math.round((averageRate / 100) * plotHeight);

    // Usa apenas dias que possuem registros para desenhar uma curva fiel sem quedas artificiais a 0%
    const activePoints = points
      .map((p, idx) => ({ ...p, dayIndex: idx }))
      .filter((p) => p.total > 0);

    const totalDays = Math.max(1, points.length - 1);
    const coords = activePoints.map((p) => ({
      x: leftX + Math.round((p.dayIndex / totalDays) * (rightX - leftX)),
      y: bottomY - Math.round((p.rate / 100) * plotHeight),
      rate: p.rate,
      key: p.key,
    }));

    const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
    const areaPath =
      coords.length >= 2
        ? `M ${coords[0].x} ${coords[0].y} ` +
          coords
            .slice(1)
            .map((c) => `L ${c.x} ${c.y}`)
            .join(' ') +
          ` L ${coords[coords.length - 1].x} ${bottomY} L ${coords[0].x} ${bottomY} Z`
        : '';

    const firstLabel = points[0]?.label ?? '';
    const mid1Label = points[Math.floor(points.length * 0.33)]?.label ?? '';
    const mid2Label = points[Math.floor(points.length * 0.66)]?.label ?? '';
    const lastLabel = points[points.length - 1]?.label ?? '';

    return (
      <Svg width="100%" height={132} viewBox={`0 0 ${chartWidth} 132`}>
        <Line
          x1={leftX}
          y1={topY}
          x2={rightX}
          y2={topY}
          stroke={colors.border}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <Line
          x1={leftX}
          y1={58}
          x2={rightX}
          y2={58}
          stroke={colors.border}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <Line
          x1={leftX}
          y1={bottomY}
          x2={rightX}
          y2={bottomY}
          stroke={colors.border}
          strokeWidth={1}
        />
        {/* Linha tracejada de referência da média do mês */}
        <Line
          x1={leftX}
          y1={avgY}
          x2={rightX}
          y2={avgY}
          stroke={colors.primaryBorder}
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />

        <SvgText x={0} y={18} fill={colors.textMuted} fontSize={10}>
          100%
        </SvgText>
        <SvgText x={6} y={62} fill={colors.textMuted} fontSize={10}>
          50%
        </SvgText>
        <SvgText x={12} y={106} fill={colors.textMuted} fontSize={10}>
          0%
        </SvgText>

        {areaPath ? <Path d={areaPath} fill={colors.primarySoft} opacity={0.75} /> : null}

        {coords.length >= 2 ? (
          <Polyline
            points={polylinePoints}
            stroke={colors.primary}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ) : null}

        {coords.map((coord, index) => {
          const isLast = index === coords.length - 1;
          const isLow = coord.rate < 50;
          const isHigh = coord.rate >= 90;
          if (!isLast && !isLow && !isHigh && coords.length > 8) {
            return null;
          }
          return (
            <Circle
              key={coord.key}
              cx={coord.x}
              cy={coord.y}
              r={isLast ? 4 : 3.5}
              fill={isLast ? colors.primary : colors.bg}
              stroke={
                isLow
                  ? colors.danger
                  : isHigh
                    ? colors.success
                    : colors.primary
              }
              strokeWidth={2}
            />
          );
        })}

        <SvgText x={leftX} y={122} fill={colors.textMuted} fontSize={10}>
          {firstLabel}
        </SvgText>
        <SvgText x={118} y={122} fill={colors.textMuted} fontSize={10}>
          {mid1Label}
        </SvgText>
        <SvgText x={202} y={122} fill={colors.textMuted} fontSize={10}>
          {mid2Label}
        </SvgText>
        <SvgText x={rightX} y={122} textAnchor="end" fill={colors.textMuted} fontSize={10}>
          {lastLabel}
        </SvgText>
      </Svg>
    );
  };

  const renderYearBars = () => {
    const chartWidth = 326;
    const leftX = 34;
    const rightX = 322;
    const topY = 16;
    const baselineY = 108;
    const plotHeight = baselineY - topY;
    const avgY = baselineY - Math.round((averageRate / 100) * plotHeight);
    const slotWidth = (rightX - leftX) / 12;
    const barWidth = 16;

    return (
      <Svg width="100%" height={138} viewBox={`0 0 ${chartWidth} 138`}>
        <Line
          x1={leftX}
          y1={topY}
          x2={rightX}
          y2={topY}
          stroke={colors.border}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <Line
          x1={leftX}
          y1={62}
          x2={rightX}
          y2={62}
          stroke={colors.border}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <Line
          x1={leftX}
          y1={baselineY}
          x2={rightX}
          y2={baselineY}
          stroke={colors.border}
          strokeWidth={1}
        />
        <Line
          x1={leftX}
          y1={avgY}
          x2={rightX}
          y2={avgY}
          stroke={colors.primaryBorder}
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />

        <SvgText x={0} y={20} fill={colors.textMuted} fontSize={10}>
          100%
        </SvgText>
        <SvgText x={5} y={66} fill={colors.textMuted} fontSize={10}>
          50%
        </SvgText>
        <SvgText x={11} y={112} fill={colors.textMuted} fontSize={10}>
          0%
        </SvgText>

        {points.slice(0, 12).map((point, index) => {
          const centerX = leftX + slotWidth * index + slotWidth / 2;
          const x = centerX - barWidth / 2;
          const hasData = point.total > 0;
          const barHeight = hasData
            ? Math.max(8, Math.round((point.rate / 100) * plotHeight))
            : 4;
          const y = baselineY - barHeight;

          const fill = !hasData
            ? colors.surfaceSubtle
            : point.rate >= 90
              ? colors.success
              : point.rate < 55
                ? colors.danger
                : colors.primary;

          const textFill = !hasData
            ? colors.textMuted
            : point.rate >= 90
              ? colors.success
              : point.rate < 55
                ? colors.danger
                : colors.textMuted;

          return (
            <React.Fragment key={point.key}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={4}
                fill={fill}
              />
              <SvgText
                x={centerX}
                y={126}
                textAnchor="middle"
                fill={textFill}
                fontSize={10}
                fontWeight={point.rate >= 90 || (hasData && point.rate < 55) ? '700' : '600'}
              >
                {point.shortLabel}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    );
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.average, { color: colors.primary }]}>
          Média: {averageRate}%
        </Text>
      </View>

      {period === 'week'
        ? renderWeekBars()
        : period === 'month'
          ? renderMonthLine()
          : renderYearBars()}

      <Text style={[styles.caption, { color: colors.textMuted }]}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: spacing[4],
    borderWidth: 1,
    borderRadius: radii.lg,
    gap: spacing[3],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  average: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  caption: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
});
