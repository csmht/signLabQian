import type { Ref } from "vue";

export interface QueryOptions {
  queryKey: Ref<readonly unknown[]> | readonly unknown[];
  enable?: boolean|(() => boolean);
}