import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import CountdownView from "./view";
export type CountdownProps = WithLayout<{ targetDate: string; expiredText: string; dayLabel: string; hourLabel: string; minuteLabel: string; secondLabel: string }>;
const Internal: ComponentConfig<CountdownProps> = {
  label: "Countdown",
  fields: { targetDate: { type: "text", label: "Target date and time (ISO or local date)" }, expiredText: { type: "text", label: "Expired message" }, dayLabel: { type: "text", label: "Days label" }, hourLabel: { type: "text", label: "Hours label" }, minuteLabel: { type: "text", label: "Minutes label" }, secondLabel: { type: "text", label: "Seconds label" } },
  defaultProps: { targetDate: "2027-01-01T00:00:00", expiredText: "This offer has ended.", dayLabel: "Days", hourLabel: "Hours", minuteLabel: "Minutes", secondLabel: "Seconds" },
  render: (props) => <CountdownView targetDate={props.targetDate} expiredText={props.expiredText} labels={[props.dayLabel, props.hourLabel, props.minuteLabel, props.secondLabel]} />,
};
export const Countdown = withLayout(Internal);
