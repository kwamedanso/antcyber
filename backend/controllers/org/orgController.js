// controllers/org/orgController.js
const {
    listOrgUnits,
    getOrgUnitById,
    createOrgUnit,
    updateOrgUnit,
    deleteOrgUnit,
} = require('../../services/org/org.service');

const listOrgUnitsController = async (req, res, next) => {
    try {
        const units = await listOrgUnits({
            search: req.query.search,
            unit_type: req.query.unit_type,
            is_active: req.query.is_active,
        });

        return res.status(200).json({
            success: true,
            message: 'Organization units retrieved successfully.',
            data: units,
        });
    } catch (error) {
        return next(error);
    }
};

const getOrgUnitController = async (req, res, next) => {
    try {
        const unit = await getOrgUnitById(req.params.id);
        return res.status(200).json({
            success: true,
            message: 'Organization unit retrieved successfully.',
            data: unit,
        });
    } catch (error) {
        return next(error);
    }
};

const createOrgUnitController = async (req, res, next) => {
    try {
        const unit = await createOrgUnit(req.body || {});
        return res.status(201).json({
            success: true,
            message: 'Organization unit created successfully.',
            data: unit,
        });
    } catch (error) {
        return next(error);
    }
};

const updateOrgUnitController = async (req, res, next) => {
    try {
        const unit = await updateOrgUnit(req.params.id, req.body || {});
        return res.status(200).json({
            success: true,
            message: 'Organization unit updated successfully.',
            data: unit,
        });
    } catch (error) {
        return next(error);
    }
};

const deleteOrgUnitController = async (req, res, next) => {
    try {
        await deleteOrgUnit(req.params.id);
        return res.status(200).json({
            success: true,
            message: 'Organization unit deleted successfully.',
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    listOrgUnitsController,
    getOrgUnitController,
    createOrgUnitController,
    updateOrgUnitController,
    deleteOrgUnitController,
};
