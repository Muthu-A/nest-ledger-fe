import { useTranslation } from "react-i18next";
import ReminderCard from "./ReminderCard";
import EmptyStateCard from "./EmptyStateCard";

interface ReminderListProps {
  reminders: any;
}

export default function ReminderList({ reminders }: ReminderListProps) {
  const { t } = useTranslation();

  return (
    <section
      className="panel reminder-list-panel"
      style={{ height: "410px", minHeight: "410px", maxHeight: "410px" }}
    >
      <div className="panel-header">
        <div>
          <h3>{t("bills.upcomingReminders")}</h3>
        </div>
      </div>
      {reminders?.length === 0 && (
        <EmptyStateCard variant="reminders" showButton={false} />
      )}
      <div className="reminder-list-scroll">
        {reminders &&
          reminders.length > 0 &&
          reminders.map((reminder: any, idx: number) => (
            <ReminderCard key={reminder.id} reminder={reminder} variant={idx % 3} />
          ))}
      </div>
    </section>
  );
}
