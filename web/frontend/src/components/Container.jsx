// src/components/Container.jsx
import { CONTAINER } from "../utils/style";

export default function Container({ children, className = "" }) {
  return <div className={`${CONTAINER} ${className}`}>{children}</div>;
}
