const { Router } = require('express');
const securityRouter = require('./security');
const userRouter = require('./user');

const router = Router();

router.use('/security', securityRouter);
router.use('/users', userRouter);

module.exports = router;
