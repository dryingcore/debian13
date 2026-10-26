export interface FsChange {
  path: string;
  kind: 'create' | 'update' | 'delete' | 'rename';
  oldPath?: string;
}
