# Email Setup Summary - MindTRX Inner Map

## ✅ Completed Setup

### Files Modified

#### 1. **Frontend: `src/pages/Results.tsx`**
- **Added import**: `useToast` hook for toast notifications
- **Updated `handleEmailReport` function**: Now sends individual score fields instead of a nested scores object
- **Request body now includes**:
  - `name` - User's name
  - `email` - User's email address
  - `reportCode` - The unique report code
  - `comm50` - Communication score (0-50)
  - `trust50` - Trust score (0-50)
  - `quadrant` - User's quadrant classification
  - `position` - User's position within the quadrant

### Files Already in Place (No Changes Needed)

#### 2. **Backend: `api/send-email.ts`**
- ✅ Already configured as a Vercel serverless function
- ✅ Uses nodemailer with SMTP configuration from environment variables
- ✅ Properly typed with TypeScript
- ✅ Includes beautiful HTML email template with MINDTRX branding
- ✅ Handles CORS properly
- ✅ Includes error handling and validation

#### 3. **Dependencies: `package.json`**
- ✅ `nodemailer: ^7.0.10` - Email sending library
- ✅ `@types/nodemailer: ^7.0.4` - TypeScript types
- ✅ `@vercel/node: ^5.5.6` - Vercel serverless function types

## 🔄 Data Flow

```
User fills form on Results page
        ↓
Frontend (Results.tsx) calls /api/send-email
        ↓
Vercel Serverless Function (api/send-email.ts)
        ↓
Nodemailer creates email with SMTP
        ↓
Email sent to user's inbox
```

## 🌐 Vercel Deployment Configuration

### Required Environment Variables

You **MUST** set these environment variables in your Vercel project settings:

| Variable | Description | Example |
|----------|-------------|---------|
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP server port | `587` (TLS) or `465` (SSL) |
| `SMTP_USER` | SMTP authentication username | `your-email@gmail.com` |
| `SMTP_PASS` | SMTP authentication password | `your-app-specific-password` |
| `SMTP_FROM` | (Optional) Sender email address | Defaults to `SMTP_USER` |
| `VERCEL_URL` | (Auto-provided by Vercel) | Used for email links |

### Setting Environment Variables in Vercel

1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add each of the required variables above
4. Select which environments to apply to: **Production**, **Preview**, **Development**
5. Click **Save**

### Gmail-Specific Setup (if using Gmail)

If using Gmail as your SMTP provider:

1. **Enable 2-Factor Authentication** on your Google account
2. **Generate an App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and your device
   - Copy the generated 16-character password
3. **Use these settings**:
   - `SMTP_HOST`: `smtp.gmail.com`
   - `SMTP_PORT`: `587`
   - `SMTP_USER`: Your Gmail address
   - `SMTP_PASS`: The 16-character app password (no spaces)

## 📧 Email Template Features

The email sent to users includes:

- **MINDTRX branding** with gradient header
- **Report code** prominently displayed
- **Score breakdown**:
  - Communication score (0-50)
  - Trust score (0-50)
- **Quadrant classification**
- **Position within quadrant**
- **Direct link** to view full report online
- **Responsive design** for mobile and desktop
- **Dark theme** matching the MINDTRX aesthetic

## 🧪 Testing

### Local Testing
```bash
# 1. Create a .env.local file with your SMTP credentials
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@mindtrx.app

# 2. Run the dev server
npm run dev

# 3. Complete a quiz and test the email functionality
```

### Production Testing

After deploying to Vercel:
1. Complete the assessment
2. On the Results page, enter your name and email
3. Click "Send Report"
4. Check your inbox (and spam folder) for the email

## 🔍 Troubleshooting

### Email Not Sending

1. **Check Vercel Logs**:
   - Go to your Vercel project → **Deployments**
   - Click on your deployment → **Functions** tab
   - Check logs for the `send-email` function

2. **Verify Environment Variables**:
   - Ensure all required variables are set in Vercel
   - Variables should be set for the correct environment (Production/Preview)

3. **SMTP Authentication Issues**:
   - Gmail: Use an app-specific password, not your regular password
   - Other providers: Check if "less secure apps" or similar settings need to be enabled

4. **Port Issues**:
   - Try port `587` (STARTTLS) first
   - If that fails, try port `465` (SSL) and update `secure: false` to `secure: true` in the code

### Email Goes to Spam

- Add SPF and DKIM records to your domain
- Use a professional "from" address (not a personal Gmail)
- Consider using a dedicated email service (SendGrid, Mailgun, etc.)

## 📝 Comparison with MindTRX-Quiz

This implementation follows the same architecture as MindTRX-Quiz:

✅ **Same SMTP environment variables**
✅ **Similar nodemailer configuration**
✅ **Comparable email template structure**
✅ **Self-contained** (no cross-project dependencies)
✅ **Vercel-compatible** API route structure

**Key Differences**:
- Uses Vercel serverless functions instead of Next.js API routes
- Different email template styling (dark theme vs. light theme)
- Simplified request body structure

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Set all SMTP environment variables in Vercel
- [ ] Test email sending in Preview deployment
- [ ] Verify email links work correctly
- [ ] Check email rendering in multiple email clients
- [ ] Test with different email providers (Gmail, Outlook, etc.)
- [ ] Monitor Vercel function logs for errors
- [ ] Set up email notifications for function failures (optional)

## 🔐 Security Notes

- Never commit `.env` files with real credentials
- Use app-specific passwords for Gmail
- Consider rate limiting the email endpoint to prevent abuse
- The current implementation has CORS enabled (`*`) - consider restricting to your domain in production

## 📚 Additional Resources

- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [Nodemailer Documentation](https://nodemailer.com/about/)
- [Gmail App Passwords](https://support.google.com/accounts/answer/185833)

---

**Status**: ✅ Email functionality is fully implemented and ready for deployment
**Last Updated**: November 19, 2025

