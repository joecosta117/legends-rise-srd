import type { ComponentProps } from "react";
import Monster from "../Monster";
import { contentId } from "../../utils/contentId";
export function Mount(props: ComponentProps<typeof Monster>) {
  return <Monster {...props} id={contentId("mount", props.name)} />;
}
