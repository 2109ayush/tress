import React, { useEffect, useState } from 'react';

interface ReversalAlert {
  symbol: string;
  type: 'morning-reversal' | 'afternoon-reversal' | 'breakout' | 'after-hours-surge';
  direction: 'up' | 'down';
  strength: 'low' | 'medium' | 'high';
  price: number;
  reversalScore: string;
  timestamp: string;
}

interface AlertsProps {
  alerts: ReversalAlert[];
  onAlertClick?: (alert: ReversalAlert) => void;
}

export const ReversalAlerts: React.FC<AlertsProps> = ({
  alerts,
  onAlertClick
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleAlertClick = (alert: ReversalAlert) => {
    onAlertClick?.(alert);
    setIsExpanded(true);
  };

  return (
    <div>
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="cursor-pointer hover:text-blue-600 flex items-center justify-between p-2"
      >
        <h3 className="font-medium text-sm">
          {alerts.length} Trend Reversal Alerts
        </h3>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="transition-transform duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>

      {isExpanded && (
        <div className="mt-2 max-h-[400px] overflow-y-auto space-y-2">
          {alerts.map((alert, index) => (
            <div
              key={index}
              className={`p-3 rounded border-l-4 ${
                alert.direction === 'down' ? 'bg-red-100 border-red-500' : 'bg-green-100 border-green-500'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">{alert.symbol}</span>
                <span className="text-xs text-gray-500">{alert.timestamp}</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    alert.direction === 'down' ? 'bg-red-500' : 'bg-green-500'
                  }`}
                ></span>
                <span className="text-xs text-gray-600">
                  {alert.direction.toUpperCase()} {alert.strength}
                </span>
                <span className="text-xs ml-2 opacity-70">
                  Score: {alert.reversalScore}
                </span>
              </div>
              <div className="mt-1 text-sm">
                {alert.type.replace('-', ' ')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};