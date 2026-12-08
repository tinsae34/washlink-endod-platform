const express = require('express');
const router = express.Router();
const { SettingsMySql } = require('../models/mysql');

const formatSetting = (s) => {
  if (!s) return null;
  const p = s.get ? s.get({ plain: true }) : s;
  return {
    _id: p.id,
    key: p.key,
    value: p.value,
    description: p.description,
    updatedBy: p.updatedBy,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
};

router.get('/:key', async (req, res) => {
  try {
    const setting = await SettingsMySql.findOne({ where: { key: req.params.key } });
    if (!setting) {
      return res.status(404).json({ message: 'Setting not found' });
    }
    res.json(formatSetting(setting));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:key', async (req, res) => {
  try {
    const { value, description, updatedBy } = req.body;
    const key = req.params.key;

    let setting = await SettingsMySql.findOne({ where: { key } });
    if (!setting) {
      setting = await SettingsMySql.create({
        key,
        value,
        description,
        updatedBy: updatedBy != null ? String(updatedBy) : null,
      });
    } else {
      await setting.update({
        value,
        description: description !== undefined ? description : setting.description,
        updatedBy: updatedBy !== undefined ? (updatedBy != null ? String(updatedBy) : null) : setting.updatedBy,
      });
      await setting.reload();
    }

    res.json({ message: 'Setting updated successfully', setting: formatSetting(setting) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
