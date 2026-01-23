
// src/utils/chartUtils.js

/**
 * Convierte un color hexadecimal a un formato RGBA.
 * @param {string} hex - El color en formato hexadecimal (ej. '#FF5733').
 * @param {number} alpha - El valor de transparencia (de 0 a 1).
 * @returns {string} El color en formato RGBA (ej. 'rgba(255, 87, 51, 1)').
 */
export const hexToRgba = (hex, alpha = 1) => {
    if (!hex || !/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
        // Devuelve un color por defecto si el formato es inválido para evitar errores
        return `rgba(0,0,0,${alpha})`;
    }
    let c = hex.substring(1).split('');
    if (c.length === 3) {
        c = [c[0], c[0], c[1], c[1], c[2], c[2]];
    }
    c = '0x' + c.join('');
    return `rgba(${(c >> 16) & 255}, ${(c >> 8) & 255}, ${c & 255}, ${alpha})`;
};

/**
 * Crea un degradado lineal vertical para un gráfico de Chart.js.
 * @param {CanvasRenderingContext2D} ctx - El contexto del canvas del gráfico.
 * @param {object} chartArea - El área del gráfico proporcionada por Chart.js.
 * @param {string} color - El color base para el degradado.
 * @returns {CanvasGradient | null} El objeto de degradado del canvas.
 */
export const createVerticalGradient = (ctx, chartArea, color) => {
    if (!chartArea || !color) return null;
    const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
    gradient.addColorStop(0, hexToRgba(color, 0));
    gradient.addColorStop(0.5, hexToRgba(color, 0.25));
    gradient.addColorStop(1, hexToRgba(color, 0.6));
    return gradient;
};

/**
 * Crea un degradado lineal horizontal para un gráfico de Chart.js.
 * @param {CanvasRenderingContext2D} ctx - El contexto del canvas del gráfico.
 * @param {object} chartArea - El área del gráfico proporcionada por Chart.js.
 * @param {string} color1 - El color de inicio del degradado.
 * @param {string} color2 - El color de fin del degradado.
 * @returns {CanvasGradient | null} El objeto de degradado del canvas.
 */
export const createHorizontalGradient = (ctx, chartArea, color1, color2) => {
    if (!chartArea || !color1 || !color2) return null;
    const gradient = ctx.createLinearGradient(chartArea.left, 0, chartArea.right, 0);
    gradient.addColorStop(0, hexToRgba(color1, 0.8));
    gradient.addColorStop(1, hexToRgba(color2, 0.8));
    return gradient;
};
