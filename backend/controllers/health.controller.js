exports.getHealthStatus = (req, res) => {
  res.status(200).json({
    success: true,
    service: 'Smart Material Gatepass Management System',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};
