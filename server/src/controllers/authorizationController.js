const adminTest = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin authorization successful",
  });
};

const studentTest = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Student authorization successful",
  });
};

module.exports = {
  adminTest,
  studentTest,
};
