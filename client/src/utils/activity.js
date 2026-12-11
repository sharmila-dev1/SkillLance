const who = (item) => item.personName ?? "Someone";

const TEXT = {
  client: {
    proposal_received: (i) => `${who(i)} sent a proposal`,
    contract_active: (i) => `Contract with ${who(i)} is active`,
    contract_delivered: (i) => `${who(i)} delivered work for your review`,
    contract_completed: (i) => `You approved ${who(i)}'s work`,
    contract_cancelled: (i) => `Contract with ${who(i)} was cancelled`,
  },
  freelancer: {
    proposal_pending: () => "You sent a proposal",
    proposal_accepted: (i) => `${who(i)} accepted your proposal`,
    proposal_rejected: (i) => `${who(i)} declined your proposal`,
    proposal_withdrawn: () => "You withdrew a proposal",
    contract_active: (i) => `Contract with ${who(i)} is active`,
    contract_delivered: () => "You delivered work. Waiting for review",
    contract_completed: (i) => `${who(i)} approved your work`,
    contract_cancelled: (i) => `Contract with ${who(i)} was cancelled`,
  },
};

export function describeActivity(item, perspective) {
  const describe = TEXT[perspective]?.[item.type];
  return describe ? describe(item) : "Activity on your account";
}
