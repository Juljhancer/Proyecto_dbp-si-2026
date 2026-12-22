const router = require('express').Router();
const clientes = require('../data/clientes');
let siguienteId = 1;
const grupos = ['Pecho', 'Espalda', 'Piernas', 'Brazos', 'Abdomen', 'Hombros'];
const entre = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const buscar = req => clientes.find(c => c.id === Number(req.params.id));
const noExiste = res => res.status(404).json({ error: 'El cliente no existe' });

function validar(c) {
    if (typeof c.nombre !== 'string' || c.nombre.trim().length < 3) return 'Nombre inválido';
    if (!entre(c.edad, 18, 65)) return 'Edad inválida';
    if (!entre(c.dias, 1, 7)) return 'Días inválidos';
    if (!Array.isArray(c.musculos) || c.musculos.length === 0 ||
        !c.musculos.every(m => grupos.includes(m))) return 'Músculos inválidos';
    if (!entre(c.entrenador, 1, 6)) return 'Entrenador inválido';
}

router.get('/', (req, res) => res.json(clientes));

router.get('/:id', (req, res) => {
    const cliente = buscar(req);
    if (!cliente) return noExiste(res);
    res.json(cliente);
});

router.post('/', (req, res) => {
    const datos = req.body || {};
    const error = validar(datos);
    if (error) return res.status(400).json({ error });
    const { nombre, edad, dias, musculos, entrenador } = datos;
    const nuevo = { id: siguienteId++, nombre, edad, dias, musculos, entrenador };
    clientes.push(nuevo);
    res.status(201).json(nuevo);
});

router.put('/:id', (req, res) => {
    const cliente = buscar(req);
    if (!cliente) return noExiste(res);
    const datos = req.body || {};
    const error = validar(datos);
    if (error) return res.status(400).json({ error });
    const { nombre, edad, dias, musculos, entrenador } = datos;
    Object.assign(cliente, { nombre, edad, dias, musculos, entrenador });
    res.json(cliente);
});

router.delete('/:id', (req, res) => {
    const cliente = buscar(req);
    if (!cliente) return noExiste(res);
    clientes.splice(clientes.indexOf(cliente), 1);
    res.json({ mensaje: 'Cliente eliminado' });
});

module.exports = router;