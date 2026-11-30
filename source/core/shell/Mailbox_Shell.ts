export {
  type _Mailbox_Shell_,
  isListening__Mailbox,
  type _Api___isListening__Mailbox_,
  atsNextOf__Mailbox,
  MS_LISTENING__AGENT
}

// the mailbox as the program says it: the waits open on it for a job, and
// when an agent last called, a connection's facts, kept by the program and
// said to each page, whether an agent's listening worked out from them
interface _Mailbox_Shell_ {
  waits: number
  called: number
}

interface _Api___isListening__Mailbox_ {
  mailbox: _Mailbox_Shell_
  at: number
}

function isListening__Mailbox({
  mailbox,
  at
}: _Api___isListening__Mailbox_): boolean {
  return mailbox.waits > 0 || at - mailbox.called < MS_LISTENING__AGENT
}

function atsNextOf__Mailbox({
  mailbox,
  at
}: _Api___isListening__Mailbox_): Array<number> {
  return mailbox.waits === 0 && at - mailbox.called < MS_LISTENING__AGENT
    ? [mailbox.called + MS_LISTENING__AGENT]
    : []
}

const MS_LISTENING__AGENT = 60_000
