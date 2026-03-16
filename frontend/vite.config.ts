import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

function matchPackage(id: string, pkg: string) {
  return id.includes(`/node_modules/${pkg}/`) || id.includes(`\\node_modules\\${pkg}\\`);
}

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
  server: {
    port: 5173,
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (
              matchPackage(id, 'react') ||
              matchPackage(id, 'react-dom') ||
              matchPackage(id, 'react-router') ||
              matchPackage(id, 'react-router-dom') ||
              matchPackage(id, 'scheduler')
            ) {
              return 'framework-vendor';
            }

            if (
              matchPackage(id, 'antd') ||
              id.includes('/node_modules/@ant-design/') ||
              id.includes('\\node_modules\\@ant-design\\') ||
              matchPackage(id, 'rc-util') ||
              matchPackage(id, 'rc-field-form') ||
              matchPackage(id, 'rc-picker') ||
              matchPackage(id, 'rc-table') ||
              matchPackage(id, 'rc-tree') ||
              matchPackage(id, 'rc-dialog') ||
              matchPackage(id, 'rc-motion') ||
              matchPackage(id, 'rc-select') ||
              matchPackage(id, 'rc-menu') ||
              matchPackage(id, 'rc-pagination') ||
              matchPackage(id, 'rc-notification') ||
              matchPackage(id, 'rc-tabs') ||
              matchPackage(id, 'rc-upload') ||
              matchPackage(id, 'rc-textarea')
            ) {
              return 'ui-vendor';
            }

            if (id.includes('/node_modules/@tanstack/') || id.includes('\\node_modules\\@tanstack\\')) {
              return 'query-vendor';
            }

            if (matchPackage(id, 'axios') || matchPackage(id, 'zustand')) {
              return 'data-vendor';
            }
          }

          if (id.includes('/src/app/app-layout') || id.includes('\\src\\app\\app-layout') || id.includes('/src/components/') || id.includes('\\src\\components\\')) {
            return 'shell-feature';
          }

          if (id.includes('/src/features/gantt/') || id.includes('\\src\\features\\gantt\\') || id.includes('/src/features/comments/') || id.includes('\\src\\features\\comments\\')) {
            return 'gantt-feature';
          }

          if (id.includes('/src/features/reports/') || id.includes('\\src\\features\\reports\\') || id.includes('/src/features/resources/') || id.includes('\\src\\features\\resources\\')) {
            return 'analytics-feature';
          }

          if (id.includes('/src/features/wbs/') || id.includes('\\src\\features\\wbs\\') || id.includes('/src/features/milestones/') || id.includes('\\src\\features\\milestones\\')) {
            return 'planning-feature';
          }

          return undefined;
        },
      },
    },
  },
});
