module.exports = (req, res, next) => {
  const startedAt = process.hrtime.bigint();
  const requestPath = req.originalUrl.split("?")[0];

  res.on("finish", () => {
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.log(`[${req.method}] [${requestPath}] [${res.statusCode}] [${elapsedMs.toFixed(1)} ms]`);
  });

  next();
};
