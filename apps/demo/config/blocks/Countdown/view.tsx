"use client";
import { useEffect, useState } from "react";
import styles from "../../widgets/widgets.module.css";
type Parts = { days: number; hours: number; minutes: number; seconds: number };
function calculate(target: string): Parts | null { const end = new Date(target).getTime(); if (!Number.isFinite(end)) return null; const distance = Math.max(0, end - Date.now()); return { days: Math.floor(distance / 86400000), hours: Math.floor(distance / 3600000) % 24, minutes: Math.floor(distance / 60000) % 60, seconds: Math.floor(distance / 1000) % 60 }; }
export default function CountdownView({ targetDate, expiredText, labels }: { targetDate: string; expiredText: string; labels: string[] }) {
  const [parts, setParts] = useState<Parts | null>(() => calculate(targetDate));
  useEffect(() => { setParts(calculate(targetDate)); const timer = window.setInterval(() => setParts(calculate(targetDate)), 1000); return () => window.clearInterval(timer); }, [targetDate]);
  if (!parts) return <p className={styles.widgetError}>Enter a valid target date and time.</p>;
  if (parts.days + parts.hours + parts.minutes + parts.seconds === 0) return <div className={styles.widgetStatus}>{expiredText}</div>;
  const values = [parts.days, parts.hours, parts.minutes, parts.seconds];
  return <div className={styles.countdown}>{values.map((value, index) => <div className={styles.countdownUnit} key={index}><span className={styles.countdownNumber}>{String(value).padStart(2, "0")}</span><span className={styles.countdownLabel}>{labels[index] || ["Days","Hours","Minutes","Seconds"][index]}</span></div>)}</div>;
}
