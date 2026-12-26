import { patchSrc } from "./knit";
import styles from "./voting.module.css";

export function ActPatch({ n }: { n: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- ảnh SVG tạo trong code
  return <img className={styles.patch} src={patchSrc(n)} alt={`Số ${n}`} />;
}
