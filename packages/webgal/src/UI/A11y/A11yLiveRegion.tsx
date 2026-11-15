import { A11Y_POLITE_REGION_ID } from '@/Core/a11y/dialogAnnouncer';
import styles from './a11yLiveRegion.module.scss';

/**
 * 仅对辅助技术可见的常驻朗读容器。
 *
 * 必须常驻挂载：aria-live 区域如果在内容写入时才创建，读屏不会播报第一次内容。
 */
export default function A11yLiveRegion() {
  return (
    <div className={styles.container}>
      <div id={A11Y_POLITE_REGION_ID} role="status" aria-live="polite" aria-atomic="true" />
    </div>
  );
}
