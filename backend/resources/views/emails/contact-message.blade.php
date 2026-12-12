<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>New Portfolio Contact Message</title>
</head>
<body style="margin:0;padding:24px;background-color:#f4f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
        <tr>
            <td style="padding:20px 24px;background-color:#070709;border-bottom:3px solid #EF2B3C;">
                <p style="margin:0;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#a1a1aa;">Portfolio Notification</p>
                <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;color:#f5f5f7;">New message from {{ $contactMessage->name }}</h1>
            </td>
        </tr>
        <tr>
            <td style="padding:24px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-bottom:20px;">
                    <tr>
                        <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;width:120px;font-size:13px;color:#6b7280;">Sender</td>
                        <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;font-size:14px;font-weight:600;color:#111827;">{{ $contactMessage->name }}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;font-size:13px;color:#6b7280;">Email</td>
                        <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;font-size:14px;">
                            <a href="mailto:{{ $contactMessage->email }}" style="color:#1d4ed8;text-decoration:none;">{{ $contactMessage->email }}</a>
                        </td>
                    </tr>
                    @if ($contactMessage->project_type)
                    <tr>
                        <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;font-size:13px;color:#6b7280;">Project Type</td>
                        <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;font-size:14px;color:#111827;">{{ $contactMessage->project_type }}</td>
                    </tr>
                    @endif
                    @if ($contactMessage->subject)
                    <tr>
                        <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;font-size:13px;color:#6b7280;">Subject</td>
                        <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;font-size:14px;color:#111827;">{{ $contactMessage->subject }}</td>
                    </tr>
                    @endif
                </table>

                <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#6b7280;">Message</p>
                <div style="padding:16px;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;font-size:14px;line-height:1.65;color:#111827;">{!! nl2br(e($contactMessage->message)) !!}</div>

                <div style="margin-top:22px;">
                    <a href="{{ rtrim((string) config('app.url'), '/') }}/admin" style="display:inline-block;padding:10px 18px;background-color:#EF2B3C;color:#ffffff;text-decoration:none;border-radius:6px;font-size:13px;font-weight:600;">
                        Open Admin Inbox
                    </a>
                </div>
            </td>
        </tr>
        <tr>
            <td style="padding:14px 24px;background-color:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
                Reply directly to this email to respond to {{ $contactMessage->name }}.
            </td>
        </tr>
    </table>
</body>
</html>
