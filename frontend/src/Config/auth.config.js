
//  CONFIGURACIÓN DE AWS COGNITO

export const cognitoConfig = {
  authority: 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_iheBfIEVe',
  client_id: '18dqsc4m66ii15jcfbsabkv6s',
  redirect_uri: 'http://localhost:4200/auth/callback',
  post_logout_redirect_uri: 'http://localhost:4200/',
  response_type: 'code',
  scope: 'openid email',
  automaticSilentRenew: true,
  loadUserInfo: true,
  validateSubOnSilentRenew: true,
  includeIdTokenInSilentRenew: true,
  monitorSession: true,
  
  // Seccion metadata para endpoints de Cognito es importante para que la libreria oidc-client-ts a donde envia, a donde solicitar, y donde obtener
  metadata: {
    issuer: 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_iheBfIEVe',
    authorization_endpoint: 'https://us-east-1ihebfieve.auth.us-east-1.amazoncognito.com/oauth2/authorize',
    token_endpoint: 'https://us-east-1ihebfieve.auth.us-east-1.amazoncognito.com/oauth2/token',
    userinfo_endpoint: 'https://us-east-1ihebfieve.auth.us-east-1.amazoncognito.com/oauth2/userInfo',
    end_session_endpoint: 'https://us-east-1ihebfieve.auth.us-east-1.amazoncognito.com/logout',
    jwks_uri: 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_iheBfIEVe/.well-known/jwks.json'
  }
};

export const COGNITO_HOSTED_UI = 'https://us-east-1ihebfieve.auth.us-east-1.amazoncognito.com';

// URL para el login directo en Cognito Hosted UI
export const getLoginUrl = () => {
  return `${COGNITO_HOSTED_UI}/oauth2/authorize?client_id=${cognitoConfig.client_id}&response_type=${cognitoConfig.response_type}&scope=${encodeURIComponent(cognitoConfig.scope)}&redirect_uri=${encodeURIComponent(cognitoConfig.redirect_uri)}`;
};

// URL para el logout
export const getLogoutUrl = () => {
  return `${COGNITO_HOSTED_UI}/logout?client_id=${cognitoConfig.client_id}&logout_uri=${encodeURIComponent(cognitoConfig.post_logout_redirect_uri)}`;
};

// Información del User Pool (para referencia)
export const COGNITO_INFO = {
  region: 'us-east-1',
  userPoolId: 'us-east-1_iheBfIEVe',
  clientId: '18dqsc4m66ii15jcfbsabkv6s',
  domain: 'us-east-1ihebfieve'
};