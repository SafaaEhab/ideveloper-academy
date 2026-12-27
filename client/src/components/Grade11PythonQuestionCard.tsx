import Grade11PlatformQuestionCard, {
  type Grade11PlatformQuestionCardProps,
} from "@/components/Grade11PlatformQuestionCard";

export type Grade11PythonQuestionCardProps = Omit<
  Grade11PlatformQuestionCardProps,
  "dataPrefix"
>;

/** Python wrapper keeping the `data-python-*` attributes stable. */
export default function Grade11PythonQuestionCard(
  props: Grade11PythonQuestionCardProps,
) {
  return <Grade11PlatformQuestionCard {...props} dataPrefix="python" />;
}
