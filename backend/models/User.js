class User {
  constructor({ id, fullName, email, passwordHash, role, departmentId, phone, profilePhoto, status, isVerified }) {
    this.id = id;
    this.fullName = fullName;
    this.email = email;
    this.passwordHash = passwordHash;
    this.role = role;
    this.departmentId = departmentId;
    this.phone = phone;
    this.profilePhoto = profilePhoto;
    this.status = status;
    this.isVerified = isVerified;
  }
}

module.exports = User;
