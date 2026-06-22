const Settings = require('../models/Settings');

const getSettings = async () => {
  let settings = await Settings.findOne().populate('demoMode.freeCategories', 'name image');
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
};

const updateSettings = async (data) => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create(data);
  } else {
    Object.assign(settings, data);
    if (data.hero) Object.assign(settings.hero, data.hero);
    if (data.demoMode) Object.assign(settings.demoMode, data.demoMode);
    if (data.paymentGateways) Object.assign(settings.paymentGateways, data.paymentGateways);
    await settings.save();
  }
  return settings;
};

module.exports = { getSettings, updateSettings };
