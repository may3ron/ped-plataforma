-- ============================================
-- SCRIPT DE INICIALIZACIÓN BASE DE DATOS PED
-- ============================================

-- Tabla de Cursos
CREATE TABLE IF NOT EXISTS cursos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    modalidad VARCHAR(50) NOT NULL CHECK (modalidad IN ('Virtual', 'Presencial', 'Híbrido')),
    precio DECIMAL(10,2) NOT NULL,
    cupos INTEGER NOT NULL,
    inscritos INTEGER DEFAULT 0,
    catedratico_id VARCHAR(255),
    sede VARCHAR(255),
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE,
    duracion VARCHAR(100),
    horario VARCHAR(100),
    estado VARCHAR(50) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo', 'Finalizado')),
    imagen_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Inscripciones
CREATE TABLE IF NOT EXISTS inscripciones (
    id SERIAL PRIMARY KEY,
    estudiante_id VARCHAR(255) NOT NULL,
    estudiante_nombre VARCHAR(255),
    estudiante_email VARCHAR(255),
    curso_id INTEGER REFERENCES cursos(id) ON DELETE CASCADE,
    fecha_inscripcion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(50) DEFAULT 'pendiente_pago' CHECK (estado IN ('pendiente_pago', 'activo', 'completado', 'cancelado')),
    nota_final DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Pagos
CREATE TABLE IF NOT EXISTS pagos (
    id SERIAL PRIMARY KEY,
    inscripcion_id INTEGER REFERENCES inscripciones(id) ON DELETE CASCADE,
    estudiante_id VARCHAR(255) NOT NULL,
    curso_id INTEGER REFERENCES cursos(id),
    monto DECIMAL(10,2) NOT NULL,
    metodo_pago VARCHAR(100),
    estado VARCHAR(50) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'procesando', 'completado', 'fallido', 'reembolsado')),
    transaccion_id VARCHAR(255) UNIQUE,
    referencia VARCHAR(255),
    fecha_pago TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Calificaciones
CREATE TABLE IF NOT EXISTS calificaciones (
    id SERIAL PRIMARY KEY,
    inscripcion_id INTEGER REFERENCES inscripciones(id) ON DELETE CASCADE,
    estudiante_id VARCHAR(255) NOT NULL,
    curso_id INTEGER REFERENCES cursos(id),
    catedratico_id VARCHAR(255),
    tipo VARCHAR(50) CHECK (tipo IN ('examen', 'tarea', 'proyecto', 'participacion', 'final')),
    nota DECIMAL(5,2) NOT NULL,
    peso DECIMAL(5,2),
    observaciones TEXT,
    fecha_calificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Asistencias
CREATE TABLE IF NOT EXISTS asistencias (
    id SERIAL PRIMARY KEY,
    inscripcion_id INTEGER REFERENCES inscripciones(id) ON DELETE CASCADE,
    estudiante_id VARCHAR(255) NOT NULL,
    curso_id INTEGER REFERENCES cursos(id),
    fecha DATE NOT NULL,
    estado VARCHAR(50) DEFAULT 'presente' CHECK (estado IN ('presente', 'ausente', 'tardanza', 'justificado')),
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Auditoría
CREATE TABLE IF NOT EXISTS auditoria (
    id SERIAL PRIMARY KEY,
    tipo VARCHAR(100) NOT NULL,
    accion VARCHAR(255) NOT NULL,
    usuario_id VARCHAR(255) NOT NULL,
    usuario_rol VARCHAR(50),
    recurso VARCHAR(100),
    recurso_id INTEGER,
    detalles JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar el rendimiento
CREATE INDEX idx_inscripciones_estudiante ON inscripciones(estudiante_id);
CREATE INDEX idx_inscripciones_curso ON inscripciones(curso_id);
CREATE INDEX idx_pagos_estudiante ON pagos(estudiante_id);
CREATE INDEX idx_pagos_inscripcion ON pagos(inscripcion_id);
CREATE INDEX idx_calificaciones_estudiante ON calificaciones(estudiante_id);
CREATE INDEX idx_calificaciones_curso ON calificaciones(curso_id);
CREATE INDEX idx_asistencias_estudiante ON asistencias(estudiante_id);
CREATE INDEX idx_auditoria_usuario ON auditoria(usuario_id);

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Insertar cursos de ejemplo
INSERT INTO cursos (nombre, descripcion, modalidad, precio, cupos, catedratico_id, sede, fecha_inicio, duracion, horario, imagen_url) VALUES
('Python Avanzado', 'Curso completo de Python con frameworks modernos', 'Virtual', 2500.00, 30, NULL, 'Online', '2025-11-01', '8 semanas', 'Lunes y Miércoles 18:00-20:00', 'https://via.placeholder.com/300x200?text=Python'),
('Desarrollo Web Full Stack', 'HTML, CSS, JavaScript, React, Node.js', 'Presencial', 3500.00, 25, NULL, 'Campus Central', '2025-11-15', '12 semanas', 'Martes y Jueves 19:00-21:00', 'https://via.placeholder.com/300x200?text=Web+Dev'),
('Data Science', 'Análisis de datos con Python, ML y visualización', 'Híbrido', 4000.00, 20, NULL, 'Campus Norte', '2025-12-01', '10 semanas', 'Sábados 09:00-13:00', 'https://via.placeholder.com/300x200?text=Data+Science'),
('Ciberseguridad', 'Fundamentos de seguridad informática', 'Virtual', 3000.00, 30, NULL, 'Online', '2025-11-20', '8 semanas', 'Viernes 18:00-20:00', 'https://via.placeholder.com/300x200?text=Security'),
('Desarrollo Mobile con React Native', 'Creación de apps móviles', 'Presencial', 3800.00, 20, NULL, 'Campus Central', '2025-12-05', '10 semanas', 'Lunes y Miércoles 19:00-21:00', 'https://via.placeholder.com/300x200?text=Mobile'),
('Machine Learning', 'Introducción al aprendizaje automático', 'Híbrido', 4500.00, 15, NULL, 'Campus Norte', '2025-12-10', '12 semanas', 'Jueves 18:00-21:00', 'https://via.placeholder.com/300x200?text=ML');

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
CREATE TRIGGER update_cursos_updated_at BEFORE UPDATE ON cursos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_inscripciones_updated_at BEFORE UPDATE ON inscripciones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pagos_updated_at BEFORE UPDATE ON pagos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_calificaciones_updated_at BEFORE UPDATE ON calificaciones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();