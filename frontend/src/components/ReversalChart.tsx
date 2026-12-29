import React, { useEffect, useRef, useState } from 'react';
import { Chart, SeriesOptions, VolumeType } from 'lightweight-charts';

interface ReversalChartProps {
  symbol: string;
  timeframe: '1m' | '5m' | '15m' | '1H' | '1D';
  data: any[];
  showReversals?: boolean;
}

export const ReversalChart: React.FC<ReversalChartProps> = ({
  symbol,
  timeframe,
  data,
  showReversals = true
}) => {
  const chartRef = useRef<any>(null);
  const [chart, setChart] = useState<any>(null);
  const [reversalPoints, setReversalPoints] = useState<any[]>([]);

  useEffect(() => {
    if (!data || data.length === 0) {
      return;
    }

    // Transform data to chart format
    const transformedData = data.map((candle: any) => ({
      time: new Date(candle.timestamp).getTime() / 1000,
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
      volume: candle.volume || 0
    }));

    const options: SeriesOptions = {
      type: 'candlestick',
      upColor: '#04e87a',
      downColor: '#ff4656',
      wickColor: '#acacac',
      borderUpColor: '#04e87a',
      borderDownColor: '#ff4656'
    };

    setChart(
      Chart.create(chartRef.current, options)
    );

    if (chart) {
      chart.setLayout({
        background: { type: 'solid', color: #1a1a2e },
        textColor: #d1d4dc
      });

      chart.setData(df => {
        df.set(transformedData);
      });

      // Calculate reversal points if requested
      if (showReversals) {
        calculateReversalPoints(transformedData);
      }
    }

    return () => {
      if (chart) {
        chart.dispose();
      }
    };
  }, [data, showReversals]);

  useEffect(() => {
    // Calculate reversal detection points
    if (showReversals && chart && transformedData.length > 20) {
      const points = detectReversalPoints(transformedData);
      setReversalPoints(points);
    }
  }, [chart, transformedData]);

  const calculateReversalPoints = (df: any[]) => {
    const points: any[] = [];

    // Simple reversal detection:
    // - Morning reversal: 3+ consecutive green candles followed by red
    // - Afternoon reversal: price drops after being high
    for (let i = 20; i < df.length - 5; i++) {
      const recent = df.slice(i - 20, i);

      // Detect morning reversal pattern
      const greenCount = recent.filter(c => c.close > c.open).length;
      const redCount = recent.filter(c => c.close < c.open).length;

      if (greenCount >= 15 && redCount <= 2) {
        // Strong bullish trend, looking for reversal
        points.push({
          index: i,
          type: 'morning-reversal',
          price: df[i].close,
          strength: 'high'
        });
      }

      if (redCount >= 15 && greenCount <= 2) {
        // Strong bearish trend, looking for reversal
        points.push({
          index: i,
          type: 'afternoon-reversal',
          price: df[i].close,
          strength: 'high'
        });
      }
    }

    setReversalPoints(points);
  };

  const detectReversalPoints = (df: any[]): any[] => {
    const points: any[] = [];
    const lookback = 10;

    for (let i = lookback; i < df.length - lookback; i++) {
      const currentClose = df[i].close;
      const prevHighs = df.slice(i - lookback, i).map(c => c.high);
      const prevLows = df.slice(i - lookback, i).map(c => c.low);

      const maxPrev = Math.max(...prevHighs);
      const minPrev = Math.min(...prevLows);

      // Bullish reversal: price drops to support then reverses up
      if (currentClose > maxPrev * 0.98 && currentClose < maxPrev) {
        points.push({
          index: i,
          type: 'bullish-support-reversal',
          price: currentClose,
          strength: 'medium'
        });
      }

      // Bearish reversal: price rises to resistance then reverses down
      if (currentClose < minPrev * 1.02 && currentClose > minPrev) {
        points.push({
          index: i,
          type: 'bearish-resistance-reversal',
          price: currentClose,
          strength: 'medium'
        });
      }
    }

    return points;
  };

  // Render reversal points on chart
  useEffect(() => {
    if (!chart || reversalPoints.length === 0) return;

    // Add markers for reversal points
    reversalPoints.forEach((point: any) => {
      const barIndex = point.index;
      if (barIndex >= 0 && barIndex < chart.getBarCount()) {
        const bar = chart.getBar(barIndex);
        if (bar) {
          // Create visual marker
          const element = document.createElement('div');
          element.className = `reversal-marker ${point.type}`;
          element.title = `${point.type}: ₹${point.price.toFixed(2)}`;
          element.style.cssText = `
            position: absolute;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: ${point.type.includes('bullish') ? '#04e87a' : '#ff4656'};
            border: 2px solid white;
            box-shadow: 0 0 5px ${point.type.includes('bullish') ? '#04e87a' : '#ff4656'};
            z-index: 1000;
          `;

          const priceLabel = document.createElement('div');
          priceLabel.style.cssText = `
            position: absolute;
            bottom: -25px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0,0,0,0.7);
            color: white;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            white-space: nowrap;
          `;
          priceLabel.textContent = `₹${point.price.toFixed(2)}`;

          bar.element.appendChild(element);
          bar.element.appendChild(priceLabel);
        }
      }
    });
  }, [chart, reversalPoints]);

  return (
    <div className="chart-container">
      {chart ? (
        <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
      ) : (
        <div className="loading">
          <span>Loading {symbol} {timeframe} chart...</span>
        </div>
      )}
    </div>
  );
};