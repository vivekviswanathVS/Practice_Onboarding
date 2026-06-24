import { Button } from '@voicestack/component-library'
import { buildCognitoLoginUrl } from '../../api/auth'

type CognitoSignInButtonProps = {
  inviteToken?: string
  returnTo?: string
  label?: string
}

export function CognitoSignInButton({
  inviteToken,
  returnTo,
  label = 'Sign in with Cognito',
}: CognitoSignInButtonProps) {
  const href = buildCognitoLoginUrl({ inviteToken, returnTo })

  return (
    <Button
      color="brand"
      buttonType="primary"
      size="md"
      onClick={() => {
        window.location.assign(href)
      }}
    >
      {label}
    </Button>
  )
}
