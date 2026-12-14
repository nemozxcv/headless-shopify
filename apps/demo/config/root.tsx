
import type { RootConfig } from "@/core/types";
import styles from "./root.module.css";

export type RootProps = {
  title?: string;
};

export const Root: RootConfig<RootProps> = {
  render: ({ children }) => {
    return <div className={styles.Root}>{children}</div>;
  },
};

export default Root;
