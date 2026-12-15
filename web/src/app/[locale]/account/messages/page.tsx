import { type AccountProps, enter, titled } from '@/components/account/page';

export const generateMetadata = titled((_, n) => n.messages);

/** Suhbat tanlanmagan holat. Telefonda bu joy ko'rinmaydi: faqat ro'yxat turadi. */
export default async function Messages({ params }: AccountProps) {
  const { t: { messages: t } } = await enter(params, '/account/messages');
  return <div className="m-auto grid max-w-xs gap-1 p-6 text-center"><p className="font-display text-xl font-semibold">{t.pick}</p><p className="text-ink-2">{t.pickHint}</p></div>;
}
