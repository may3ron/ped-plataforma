// src/services/cognitoService.js

import { UserManager, WebStorageStateStore } from 'oidc-client-ts';
import { cognitoConfig } from '../config/auth.config';

class CognitoService {
  constructor() {
    this.userManager = new UserManager({
      ...cognitoConfig,
      userStore: new WebStorageStateStore({ store: window.localStorage })
    });
    
    // Configurar eventos de renovación automática de tokens
    this.userManager.events.addAccessTokenExpiring(() => {
      console.log('⚠️ Token próximo a expirar, renovando...');
      this.userManager.signinSilent().catch(err => {
        console.error('Error renovando token:', err);
      });
    });

    this.userManager.events.addAccessTokenExpired(() => {
      console.log('❌ Token expirado');
      this.handleTokenExpired();
    });

    this.userManager.events.addUserSignedOut(() => {
      console.log('👋 Usuario cerró sesión');
      this.clearLocalData();
    });
  }

  // ========================================
  // 🔐 INICIAR LOGIN
  // ========================================
  async login() {
    try {
      console.log('🔐 Iniciando login con Cognito...');
      await this.userManager.signinRedirect({
        state: { returnUrl: window.location.pathname }
      });
    } catch (error) {
      console.error('❌ Error en login:', error);
      throw new Error('No se pudo iniciar sesión. Por favor, intenta de nuevo.');
    }
  }

  // ========================================
  // 📥 MANEJAR CALLBACK DE COGNITO
  // ========================================
  async handleCallback() {
    try {
      console.log('🔄 Procesando callback de Cognito...');
      
      // Obtener el usuario del callback
      const user = await this.userManager.signinRedirectCallback();
      
      console.log('✅ Respuesta de Cognito:', user);
      
      if (user && user.profile) {
        // 🎭 EXTRAER ROL CORRECTAMENTE
        const rol = this.extractRole(user.profile);
        
        // Construir objeto de usuario
        const userData = {
          id: user.profile.sub,
          sub: user.profile.sub,
          email: user.profile.email,
          nombre: user.profile.email?.split('@')[0] || 'Usuario',
          rol: rol, // ✅ USAR ROL EXTRAÍDO
          accessToken: user.access_token,
          idToken: user.id_token,
          expiresAt: user.expires_at,
          profile: user.profile
        };
        
        // 🔐 GUARDAR EN LOCALSTORAGE
        localStorage.setItem('cognito_user', JSON.stringify(userData));
        localStorage.setItem('cognito_access_token', user.access_token);
        localStorage.setItem('cognito_id_token', user.id_token);
        
        console.log('✅ Usuario guardado con rol:', userData.rol);
        
        return userData;
      }
      
      throw new Error('No se pudo obtener información del usuario');
    } catch (error) {
      console.error('❌ Error en handleCallback:', error);
      throw new Error('Error procesando la autenticación: ' + error.message);
    }
  }

  // ========================================
  // 👤 OBTENER USUARIO ACTUAL
  // ========================================
  async getUser() {
    try {
      return await this.userManager.getUser();
    } catch (error) {
      console.error('Error obteniendo usuario:', error);
      return null;
    }
  }

  // ========================================
  // 📋 OBTENER INFORMACIÓN DEL USUARIO
  // ========================================
  async getUserInfo() {
    try {
      console.log('📋 Obteniendo información del usuario...');
      
      // Intentar obtener usuario actual
      const user = await this.userManager.getUser();
      
      if (user && !user.expired) {
        console.log('✅ Usuario activo:', user.profile);
        
        // Extraer rol
        const role = this.extractRole(user.profile);
        
        return {
          id: user.profile.sub,
          email: user.profile.email,
          nombre: user.profile.email?.split('@')[0] || 'Usuario',
          rol: role,
          emailVerified: user.profile.email_verified,
          groups: user.profile['cognito:groups'] || [],
          profile: user.profile,
          accessToken: user.access_token,
          idToken: user.id_token
        };
      }
      
      // Si no hay usuario activo, intentar cargar de localStorage
      const savedUser = localStorage.getItem('cognito_user');
      if (savedUser) {
        console.log('✅ Usuario cargado de localStorage');
        return JSON.parse(savedUser);
      }
      
      throw new Error('No hay usuario autenticado');
    } catch (error) {
      console.error('❌ Error obteniendo usuario:', error);
      throw error;
    }
  }

  // ========================================
  // 🎭 EXTRAER ROL DEL USUARIO - ✅ MEJORADO
  // ========================================
  extractRole(profile) {
    console.log('🔍 Extrayendo rol del perfil:', profile);

  // ATENCION WORKAROUND TEMPORAL - Borrar cuando Cognito tenga roles configurados
  if (profile.email === 'gamielfuentes@gmail.com') {
    return 'estudiante'; // o 'catedratico' para probar
  }
  if (profile.email === 'bfuentesh1@miumg.edu.gt') {
    return 'estudiante';
  }

  if (profile.email === 'gamielsteven@hotmail.com') {
    return 'catedratico';
  }

    // 1️⃣ Buscar en custom:rol (con 'o')
    if (profile['custom:rol']) {
      const rol = this.normalizeRole(profile['custom:rol']);
      console.log('✅ Rol encontrado en custom:rol:', rol);
      return rol;
    }
    
    // 2️⃣ Buscar en custom:role (con 'e')
    if (profile['custom:role']) {
      const rol = this.normalizeRole(profile['custom:role']);
      console.log('✅ Rol encontrado en custom:role:', rol);
      return rol;
    }
    
    // 3️⃣ Buscar en cognito:groups
    const groups = profile['cognito:groups'] || [];
    if (groups.length > 0) {
      const rol = this.normalizeRole(groups[0]);
      console.log('✅ Rol encontrado en cognito:groups:', rol);
      return rol;
    }
    
    // 4️⃣ Buscar en role (sin prefijo)
    if (profile['role']) {
      const rol = this.normalizeRole(profile['role']);
      console.log('✅ Rol encontrado en role:', rol);
      return rol;
    }
    
    // 5️⃣ Buscar en rol (sin prefijo)
    if (profile['rol']) {
      const rol = this.normalizeRole(profile['rol']);
      console.log('✅ Rol encontrado en rol:', rol);
      return rol;
    }
    
    // ⚠️ Por defecto, todos son estudiantes
    console.log('⚠️ No se encontró rol, usando estudiante por defecto');
    return 'estudiante';
  }

  // ========================================
  // 🔄 NORMALIZAR ROL - ✅ NUEVO
  // ========================================
  normalizeRole(rol) {
    if (!rol) return 'estudiante';
    
    const rolLower = rol.toString().toLowerCase().trim();
    
    // Mapear variaciones de roles
    if (rolLower.includes('admin')) return 'administrador';
    if (rolLower.includes('catedratico') || rolLower.includes('catedrático')) return 'catedratico';
    if (rolLower.includes('profesor') || rolLower.includes('teacher')) return 'catedratico';
    if (rolLower.includes('estudiante') || rolLower.includes('student')) return 'estudiante';
    if (rolLower.includes('alumno')) return 'estudiante';
    
    // Roles exactos normalizados
    if (rolLower === 'administrador' || rolLower === 'admin') return 'administrador';
    if (rolLower === 'catedratico' || rolLower === 'catedrático') return 'catedratico';
    if (rolLower === 'estudiante') return 'estudiante';
    
    // Si no coincide con ninguno, retornar estudiante por defecto
    return 'estudiante';
  }

  // ========================================
  // ✅ VERIFICAR SI TIENE UN ROL ESPECÍFICO - ✅ NUEVO
  // ========================================
  async hasRole(requiredRole) {
    try {
      const userInfo = await this.getUserInfo();
      return userInfo.rol === this.normalizeRole(requiredRole);
    } catch (error) {
      return false;
    }
  }

  // ========================================
  // ✅ VERIFICAR SI TIENE UNO DE VARIOS ROLES - ✅ NUEVO
  // ========================================
  async hasAnyRole(roles = []) {
    try {
      const userInfo = await this.getUserInfo();
      return roles.some(role => userInfo.rol === this.normalizeRole(role));
    } catch (error) {
      return false;
    }
  }

  // ========================================
  // 🔑 OBTENER TOKEN DE ACCESO
  // ========================================
  async getAccessToken() {
    try {
      const user = await this.userManager.getUser();
      if (user && !user.expired) {
        return user.access_token;
      }
      
      // Intentar renovar el token
      await this.userManager.signinSilent();
      const renewedUser = await this.userManager.getUser();
      return renewedUser?.access_token;
    } catch (error) {
      console.error('❌ Error obteniendo token:', error);
      return null;
    }
  }

  // ========================================
  // 🎫 OBTENER ID TOKEN
  // ========================================
  async getIdToken() {
    const user = await this.getUser();
    return user?.id_token;
  }

  // ========================================
  // 📊 OBTENER HEADERS DE AUTENTICACIÓN
  // ========================================
  async getApiHeaders() {
    const token = await this.getAccessToken();
    if (!token) {
      throw new Error('No hay token de acceso disponible');
    }
    
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  // ========================================
  // 🔓 CERRAR SESIÓN
  // ========================================
  async logout() {
    try {
      console.log('🔓 Cerrando sesión...');
      
      // Limpiar localStorage
      this.clearLocalData();
      localStorage.removeItem('cognito_user');
      localStorage.removeItem('cognito_access_token');
      localStorage.removeItem('cognito_id_token');
      
      // Cerrar sesión en Cognito
      await this.userManager.signoutRedirect();
      
      console.log('✅ Sesión cerrada');
    } catch (error) {
      console.error('❌ Error cerrando sesión:', error);
      // Forzar limpieza local si falla
      this.clearLocalData();
      window.location.href = '/';
    }
  }

  // ========================================
  // ✅ VERIFICAR SI ESTÁ AUTENTICADO
  // ========================================
  async isAuthenticated() {
    try {
      const user = await this.getUser();
      return user !== null && !user.expired;
    } catch (error) {
      console.error('Error verificando autenticación:', error);
      return false;
    }
  }

  // ========================================
  // ⏰ MANEJAR TOKEN EXPIRADO
  // ========================================
  async handleTokenExpired() {
    this.clearLocalData();
    window.location.href = '/';
  }

  // ========================================
  // 🗑️ LIMPIAR DATOS LOCALES
  // ========================================
  clearLocalData() {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('oidc.') || key.includes('cognito'))) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
  }

  // ========================================
  // 🔄 RENOVAR TOKEN MANUALMENTE
  // ========================================
  async renewToken() {
    try {
      console.log('🔄 Renovando token...');
      const user = await this.userManager.signinSilent();
      console.log('✅ Token renovado exitosamente');
      return user;
    } catch (error) {
      console.error('❌ Error renovando token:', error);
      throw error;
    }
  }
}

// ⭐ EXPORTAR INSTANCIA ÚNICA
export default new CognitoService();