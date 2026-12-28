import nodemailer from "nodemailer";

type RaisedTicket = {
  id: number;
  title: string;
  priority: string;
  description: string;
};

function getMailConfig() {
  const user = process.env.GMAIL_USER;
  const password = process.env.GMAIL_APP_PASSWORD;
  const notifyEmail = process.env.NOTIFY_EMAIL;

  if (!user || !password || !notifyEmail) {
    throw new Error(
      "Missing GMAIL_USER, GMAIL_APP_PASSWORD or NOTIFY_EMAIL configuration",
    );
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass: password,
    },
  });

  return { transporter, from: user, to: notifyEmail };
}

export async function sendTicketRaisedEmail(ticket: RaisedTicket) {
  const { transporter, from, to } = getMailConfig();

  await transporter.sendMail({
    from,
    to,
    subject: `Ticket ${ticket.id} raised`,
    text: [
      `Title: ${ticket.title}`,
      `Priority: ${ticket.priority}`,
      `Description: ${ticket.description}`,
    ].join("\n"),
  });
}

export async function sendTicketAnsweredEmail(
  ticketId: number,
  reply: string,
) {
  const { transporter, from, to } = getMailConfig();

  await transporter.sendMail({
    from,
    to,
    subject: `Ticket ${ticketId} answered`,
    text: reply,
  });
}
