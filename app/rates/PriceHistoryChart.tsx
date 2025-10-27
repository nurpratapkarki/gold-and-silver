import React, { useState } from 'react';
import { View as RNView, StyleSheet, Dimensions, Text } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Colors from '@/constants/Colors';

interface PriceHistoryChartProps {
  chartData: any;
  loading: boolean;
  metal: 'gold' | 'silver';
}

const PriceHistoryChart: React.FC<PriceHistoryChartProps> = ({ chartData, loading, metal }) => {
  const screenWidth = Dimensions.get('window').width;
  const [tooltip, setTooltip] = useState<{ visible: boolean, x: number, y: number, value: number, date: string } | null>(null);

  if (loading) {
    return (
      <RNView style={styles.container}>
        <RNView style={styles.header}>
          <Text style={styles.title}>Price History (30 Days)</Text>
          <Text style={styles.subtitle}>Source: Federation of Nepal Gold and Silver Dealers' Association</Text>
        </RNView>
        <RNView style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading chart data...</Text>
        </RNView>
      </RNView>
    );
  }

  if (!chartData || !chartData.chart_data) {
    return (
      <RNView style={styles.container}>
        <RNView style={styles.header}>
          <Text style={styles.title}>Price History (30 Days)</Text>
          <Text style={styles.subtitle}>Source: Federation of Nepal Gold and Silver Dealers' Association</Text>
        </RNView>
        <RNView style={styles.errorContainer}>
          <Text style={styles.errorText}>Unable to load chart data</Text>
        </RNView>
      </RNView>
    );
  }

  const isGold = metal === 'gold';

  // Use per tola rates if available, otherwise fall back to per 10g rates
  const dataArr = isGold
    ? (chartData.chart_data.gold_fine_per_tola?.length > 0
      ? chartData.chart_data.gold_fine_per_tola.slice(-7)
      : chartData.chart_data.gold_fine.slice(-7))
    : (chartData.chart_data.silver_per_tola?.length > 0
      ? chartData.chart_data.silver_per_tola.slice(-7)
      : chartData.chart_data.silver.slice(-7));
  const labels = chartData.chart_data.labels.slice(-7);
  const dates = chartData.chart_data.dates.slice(-7); // Use the ISO dates array
  const color = isGold ? '#D4AF37' : '#C0C0C0';
  const label = isGold ? 'Gold (Fine) - Per Tola' : 'Silver - Per Tola';

  // Calculate percentage change
  const change = dataArr.length > 1 ?
    ((dataArr[dataArr.length - 1] - dataArr[0]) / dataArr[0] * 100).toFixed(2) : '0';

  // Get the month name from the most recent date
  const lastDate = dates.length > 0 ? new Date(dates[dates.length - 1]) : null;
  const monthName = lastDate ? lastDate.toLocaleString('en-US', { month: 'long', year: 'numeric' }) : '';

  // Format labels: show weekday names (Mon, Tue, etc.)
  const formattedLabels = dates.map((dateStr: string) => {
    try {
      // Parse ISO date string (YYYY-MM-DD)
      let date: Date | null = null;
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const [y, m, d] = dateStr.split('-').map(Number);
        date = new Date(y, m - 1, d);
      } else {
        date = new Date(dateStr);
      }
      return isNaN(date.getTime()) ? dateStr : date.toLocaleString('en-US', { weekday: 'short' });
    } catch (error) {
      console.warn('Error parsing date:', dateStr, error);
      return dateStr;
    }
  });

  // Format tooltip date for better display
  const formatTooltipDate = (dateStr: string) => {
    try {
      let date: Date | null = null;
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const [y, m, d] = dateStr.split('-').map(Number);
        date = new Date(y, m - 1, d);
      } else {
        date = new Date(dateStr);
      }
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      console.warn('Error formatting tooltip date:', dateStr, error);
      return dateStr;
    }
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#f8f9fa',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(27, 54, 93, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '5',
      strokeWidth: '2',
    },
    propsForBackgroundLines: {
      strokeDasharray: '3,3',
      stroke: '#e0e0e0',
      strokeWidth: 1,
    },
    fillShadowGradient: color,
    fillShadowGradientOpacity: 0.1,
  };

  return (
    <RNView style={styles.container}>
      <RNView style={styles.header}>
        <Text style={styles.title}>{label} (Past 7 Days)</Text>
        {monthName ? <Text style={styles.monthLabel}>{monthName}</Text> : null}
        <Text style={styles.subtitle}>Source: Federation of Nepal Gold and Silver Dealers' Association</Text>
        <Text style={[styles.subtitle, { fontSize: 11, color: '#999', marginTop: 2 }]}>Rates shown per tola (11.66g)</Text>
      </RNView>
      {/* Summary Card */}
      <RNView style={[styles.summaryCard, { borderLeftColor: color, marginBottom: 18, backgroundColor: '#fff', borderWidth: 0, shadowColor: '#D4AF37', shadowOpacity: isGold ? 0.08 : 0.04, shadowRadius: 8, elevation: 2 }]}>
        <Text style={[styles.summaryLabel, { fontSize: 13, color: color }]}>{label}</Text>
        <Text style={[styles.summaryValue, { fontSize: 20, color: color }]}>Rs. {dataArr[dataArr.length - 1]?.toLocaleString() || 'N/A'}</Text>
        <Text style={[styles.summaryChange, { color: parseFloat(change) >= 0 ? '#2ecc71' : '#e74c3c', fontSize: 13 }]}>
          {parseFloat(change) >= 0 ? '↗' : '↘'} {Math.abs(Number(change))}%
        </Text>
      </RNView>
      {/* Chart Container */}
      <RNView style={[styles.chartWrapper, { backgroundColor: '#fff', borderWidth: 0, padding: 0, marginBottom: 4 }]}>
        <LineChart
          data={{
            labels: formattedLabels,
            datasets: [
              {
                data: dataArr,
                color: (opacity = 1) => color,
                strokeWidth: 3,
              },
            ],
          }}
          width={screenWidth - 60}
          height={180}
          chartConfig={{
            ...chartConfig,
            backgroundGradientFrom: '#fff',
            backgroundGradientTo: '#fff',
            color: (opacity = 1) => color,
            labelColor: (opacity = 1) => '#888',
            propsForDots: {
              r: '4',
              strokeWidth: '2',
              stroke: color,
            },
            propsForBackgroundLines: {
              strokeDasharray: '2,4',
              stroke: '#ececec',
              strokeWidth: 1,
            },
          }}
          bezier
          style={{ borderRadius: 14, marginVertical: 4 }}
          withHorizontalLabels={true}
          withVerticalLabels={true}
          withDots={true}
          withShadow={false}
          withInnerLines={true}
          withOuterLines={false}
          onDataPointClick={({ value, index, x, y }) => {
            setTooltip({
              visible: true,
              x,
              y,
              value,
              date: dates[index],
            });
          }}
        />
        {/* Tooltip */}
        {tooltip && tooltip.visible && (
          <RNView style={{ position: 'absolute', left: tooltip.x + 10, top: tooltip.y - 30, backgroundColor: '#fff', borderRadius: 8, padding: 8, borderWidth: 1, borderColor: '#eee', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 }}>
            <Text style={{ fontWeight: '700', color }}>{isGold ? 'Gold' : 'Silver'}: Rs. {tooltip.value.toLocaleString()}</Text>
            <Text style={{ color: '#888', fontSize: 12 }}>{formatTooltipDate(tooltip.date)}</Text>
          </RNView>
        )}
        {/* Custom Legend */}
        <RNView style={[styles.legend, { borderTopWidth: 0, marginTop: 6, paddingTop: 0 }]}>
          <RNView style={styles.legendItem}>
            <RNView style={[styles.legendDot, { backgroundColor: color }]} />
            <Text style={[styles.legendText, { color }]}>{label}</Text>
          </RNView>
        </RNView>
      </RNView>
    </RNView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.light.accentNavy,
    marginBottom: 4,
  },
  monthLabel: {
    fontSize: 13,
    color: '#888',
    fontWeight: '600',
    marginBottom: 2,
    marginTop: -6,
    letterSpacing: 0.5,
    textAlign: 'left',
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  summaryContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 4,
    marginRight: 12, // add spacing between cards
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.light.accentNavy,
    marginBottom: 2,
  },
  summaryChange: {
    fontSize: 12,
    fontWeight: '700',
  },
  chartWrapper: {
    alignItems: 'center',
    backgroundColor: '#fafbfc',
    borderRadius: 16,
    padding: 12,
  },
  chart: {
    borderRadius: 16,
    marginVertical: 8,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e8e8e8',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24, // add spacing between legend items
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  legendText: {
    color: Colors.light.accentNavy,
    fontWeight: '600',
    fontSize: 13,
  },
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  loadingText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  errorContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff5f5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fed7d7',
  },
  errorText: {
    color: '#e53e3e',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default PriceHistoryChart;