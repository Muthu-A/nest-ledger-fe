import { formatCurrency } from '../../utils/currency'
import {
  Gem,
  Landmark,
  ChartCandlestick,
  PiggyBank,
  Shield,
  Bitcoin,
  Building2,
  HandCoins,
  Bell,
  CalendarClock,
} from "lucide-react";
import { BellRing } from "lucide-react";
import '../../pages/Investments/investments.css'
import { formatDate } from '../../utils/helpers';
import EmptyStateCard from '../common/EmptyStateCard';

interface ReminderIcon {
  icon: any;
  color: string;
  bg: string;
}

export const getReminderIcon = (
  category?: string
): ReminderIcon => {
  switch (category?.toLowerCase()) {
    case "gold":
      return {
        icon: Gem,
        color: "#F59E0B",
        bg: "#FEF3C7",
      };

    case "mutual funds":
      return {
        icon: Landmark,
        color: "#22C55E",
        bg: "#DCFCE7",
      };

    case "stocks":
      return {
        icon: ChartCandlestick,
        color: "#2563EB",
        bg: "#DBEAFE",
      };

    case "fixed deposit":
      return {
        icon: PiggyBank,
        color: "#8B5CF6",
        bg: "#F3E8FF",
      };

    case "ppf":
      return {
        icon: Shield,
        color: "#EC4899",
        bg: "#FCE7F3",
      };

    case "crypto":
      return {
        icon: Bitcoin,
        color: "#F97316",
        bg: "#FED7AA",
      };

    case "real estate":
      return {
        icon: Building2,
        color: "#14B8A6",
        bg: "#CCFBF1",
      };

    case "bonds":
      return {
        icon: HandCoins,
        color: "#4F46E5",
        bg: "#E0E7FF",
      };

    default:
      return {
        icon: Bell,
        color: "#6B7280",
        bg: "#F3F4F6",
      };
  }
};

interface ReminderCardsProps {
  reminders: any[]
}

export default function ReminderCards({
  reminders,
}: ReminderCardsProps) {
  if (!reminders.length) {
    return (
       <EmptyStateCard showButton={false} variant="reminders" description="No upcoming reminders." />
    );
  }

  return (
      <div className="investment-reminder-scroll">
        {reminders.map((item) => {
          const theme = getReminderIcon(item.name);

          return (
            <div
              key={item.id}
              className="investment-reminder-item"
            >
              <div
                className="investment-reminder-icon"
                style={{
                  background: theme.bg,
                  color: theme.color,
                }}
              >
                {<theme.icon size={20} />}
              </div>

              <div className="investment-reminder-content">
                <strong>{item.name}</strong>

                <span style={{fontSize:'bold' ,color:'black'}}>
                  {item.investmentName}
                </span>

                <span>
                  {formatCurrency(item.amountInvested)}
                </span>

                <small>
                  {item.frequency} • {formatDate(item.reminderDate)}
                </small>
              </div>

              <div className="investment-reminder-date">
                <CalendarClock size={16} />

                <span>Upcoming</span>
              </div>
            </div>
          );
        })}
      </div>
  );
}
