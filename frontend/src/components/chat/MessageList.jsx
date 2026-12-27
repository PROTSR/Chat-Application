// import useScrollToBottom from "../../hooks/useScrollToBottom";
// import { MessageBubble } from "./MessageBubble";
// import { NoConversationPlaceholder } from "./NoConversationPlaceholder";
// import { useSelectedConversation } from "../../hooks/useSelectedConversation";

// export function MessageList() {
//   const { activeConversation, activeConversationId } = useSelectedConversation();

//   const lastMessageId = activeConversation?.messages.at(-1)?.id;
//   const messagesScrollRef = useScrollToBottom(activeConversationId, lastMessageId);

//   return (
//     <div className="relative flex flex-1 flex-col overflow-hidden">
//       {activeConversation ? (
//         <div
//           ref={messagesScrollRef}
//           className="flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-2 py-3 sm:px-3 sm:py-4"
//         >
//           <p className="mb-3 text-center text-[11px] font-medium uppercase tracking-wide text-muted">
//             Today
//           </p>
//           {activeConversation.messages.map((message) => (
//             <MessageBubble key={message.id} message={message} />
//           ))}
//         </div>
//       ) : (
//         <NoConversationPlaceholder />
//       )}
//     </div>
//   );
// }
import { Fragment, useEffect, useState } from "react";
import useScrollToBottom from "../../hooks/useScrollToBottom";
import { MessageBubble } from "./MessageBubble";
import { NoConversationPlaceholder } from "./NoConversationPlaceholder";
import { useSelectedConversation } from "../../hooks/useSelectedConversation";

function getDateKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function formatDateLabel(date, now) {
  if (getDateKey(date) === getDateKey(now)) return "Today";

  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1
  );
  if (getDateKey(date) === getDateKey(yesterday)) return "Yesterday";

  const options = { month: "long", day: "numeric" };
  if (date.getFullYear() !== now.getFullYear()) {
    options.year = "numeric";
  }

  return date.toLocaleDateString(undefined, options);
}

function useToday() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timeoutId;

    const scheduleMidnightUpdate = () => {
      const current = new Date();
      const nextMidnight = new Date(
        current.getFullYear(),
        current.getMonth(),
        current.getDate() + 1
      );
      timeoutId = setTimeout(() => {
        setNow(new Date());
        scheduleMidnightUpdate();
      }, nextMidnight.getTime() - current.getTime());
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") setNow(new Date());
    };

    scheduleMidnightUpdate();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return now;
}

export function MessageList() {
  const { activeConversation, activeConversationId } = useSelectedConversation();
  const now = useToday();

  const lastMessageId = activeConversation?.messages.at(-1)?.id;
  const messagesScrollRef = useScrollToBottom(activeConversationId, lastMessageId);

  let lastDateKey = null;

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {activeConversation ? (
        <div
          ref={messagesScrollRef}
          className="flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-2 py-3 sm:px-3 sm:py-4"
        >
          {activeConversation.messages.map((message) => {
            const messageDate = message.createdAt ? new Date(message.createdAt) : null;
            const isValidDate = messageDate !== null && !Number.isNaN(messageDate.getTime());
            const dateKey = isValidDate ? getDateKey(messageDate) : null;
            const showDateSeparator =
              dateKey !== null && dateKey !== lastDateKey;

            if (dateKey !== null) lastDateKey = dateKey;

            return (
              <Fragment key={message.id}>
                {showDateSeparator && (
                  <p className="mb-3 mt-4 text-center text-[11px] font-medium uppercase tracking-wide text-muted first:mt-0">
                    {formatDateLabel(messageDate, now)}
                  </p>
                )}
                <MessageBubble message={message} />
              </Fragment>
            );
          })}
        </div>
      ) : (
        <NoConversationPlaceholder />
      )}
    </div>
  );
}