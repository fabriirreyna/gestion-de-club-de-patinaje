from sqlalchemy import (
    Boolean, CheckConstraint, Column, Date, DateTime, Enum, ForeignKey,
    Integer, Numeric, String, Text, Time, UniqueConstraint, false, func, true,
)
from sqlalchemy.orm import relationship

from src.database.db import Base
from src.enums.enum import (
    UserRole, StudentStatus, Category, Weekday,
    ActivityType, PaymentStatus, EnrollmentStatus,
)


class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True)
    dni = Column(String(10), unique=True, index=True, nullable=False)   # con esto se inicia sesión
    email = Column(String(255), index=True, nullable=False)             # puede repetirse
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole, name="user_role"), nullable=False)
    must_change_password = Column(Boolean, nullable=False, default=True, server_default=true())
    is_active = Column(Boolean, nullable=False, default=True, server_default=true())
    password_changed_at = Column(DateTime(timezone=True), nullable=True)

class Teacher(Base):
    __tablename__ = 'teachers'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="RESTRICT"), unique=True, nullable=False,)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    active = Column(Boolean, nullable=False, default=True, server_default=true())

    user = relationship("User")

#active indica si sigue dando clases
#is_active: indica se puede iniciar sesion

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="RESTRICT"), unique=True, nullable=False)

    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False) #(apellido)
    birth_date = Column(Date, nullable=False)

    emergency_contact_name = Column(String(100), nullable=False)
    emergency_contact_phone = Column(String(30), nullable=False)

    second_emergency_contact_name = Column(String(100), nullable=True)
    second_emergency_contact_phone = Column(String(30), nullable=True)

    health_insurance_name = Column(String(100), nullable=True)
    health_insurance_number = Column(String(50), nullable=True)

    medical_clearance_expires_at = Column(Date, nullable=True)
    dietary_restriction = Column(String(255), nullable=True)

    photo_consent = Column(Boolean, nullable=False, default=False, server_default=false())
    has_skates = Column(Boolean, nullable=False, default=False, server_default=false())
    status = Column(Enum(StudentStatus, name="student_status"), nullable=False, default=StudentStatus.ACTIVE)
    category = Column(Enum(Category, name="category"), nullable=False, default=Category.INICIACION)

    user = relationship("User")

class Schedule(Base):
    __tablename__ = "schedules"
    __table_args__ = (
        CheckConstraint("end_time > start_time", name="ck_schedule_times"),
    )

    id = Column(Integer, primary_key=True)
    teacher_id = Column(Integer, ForeignKey("teachers.id", ondelete="RESTRICT"), nullable=False)
    category = Column(Enum(Category, name="category"), nullable=False)
    weekday = Column(Enum(Weekday, name="weekday"), nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    location = Column(String(150), nullable=True)
    capacity = Column(Integer, nullable=True)  # vacío = sin límite
    is_active = Column(Boolean, nullable=False, default=True, server_default=true())
#Si la clase de los sábados deja de darse, en vez de borrarla la marcás con is_active = False. Deja de mostrarse, pero conservás el historial.

    teacher = relationship("Teacher")

class Activity(Base):
    __tablename__ = "activities"
    __table_args__ = (
        CheckConstraint("end_time > start_time", name="ck_activity_times"),
    )

    id = Column(Integer, primary_key=True)
    title = Column(String(150), nullable=False)
    type = Column(Enum(ActivityType, name="activity_type"), nullable=False)
    category = Column(Enum(Category, name="category"), nullable=True)  # vacío = todas
    teacher_id = Column(Integer, ForeignKey("teachers.id", ondelete="RESTRICT"), nullable=True)
    date = Column(Date, nullable=False, index=True)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    location = Column(String(150), nullable=True)
    description = Column(Text, nullable=True)

    teacher = relationship("Teacher")

#__table_args__ es donde van las reglas que involucran a la tabla, no a una sola columna.
#CheckConstraint es la condición que debe cumplir cada fila.
#name le pone un nombre, para reconocerla en los errores y en las migraciones.

class ActivityStudent(Base):
    __tablename__ = "activity_students"
    __table_args__ = (
        UniqueConstraint("activity_id", "student_id", name="uq_activity_student"),
    )   #UniqueConstraint: impide convocar dos veces a la misma alumna a la misma actividad.

    id = Column(Integer, primary_key=True)
    activity_id = Column(Integer, ForeignKey("activities.id", ondelete="CASCADE"), nullable=False)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="RESTRICT"), nullable=False, index=True)

    activity = relationship("Activity")
    student = relationship("Student")

#activity_students une actividades con alumnas: una actividad puede convocar a muchas, y una alumna puede estar en muchas actividades.

class Attendance(Base):
    __tablename__ = "attendances"
    __table_args__ = (
        CheckConstraint(
            "(schedule_id IS NULL) <> (activity_id IS NULL)",
            name="ck_attendance_origin",
        ),
        UniqueConstraint("student_id", "schedule_id", "date", name="uq_attendance_schedule"),
        UniqueConstraint("student_id", "activity_id", "date", name="uq_attendance_activity"),
    )

    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="RESTRICT"), nullable=False)
    schedule_id = Column(Integer, ForeignKey("schedules.id", ondelete="RESTRICT"), nullable=True)
    activity_id = Column(Integer, ForeignKey("activities.id", ondelete="RESTRICT"), nullable=True)
    date = Column(Date, nullable=False, index=True)
    present = Column(Boolean, nullable=False)

    student = relationship("Student")
    schedule = relationship("Schedule")
    activity = relationship("Activity")

#Clase semanal: se guarda schedule_id y la fecha de ese día.
#Evento o clase suelta: se guarda activity_id y la fecha de la actividad.
#CheckConstraint: obliga a completar uno de los dos, nunca ambos ni ninguno.
#UniqueConstraint: evita tomar asistencia dos veces a la misma alumna en la misma clase.
#RESTRICT: no deja borrar un horario o actividad que ya tenga asistencias.

class Payment(Base):
    __tablename__ = "payments"
    __table_args__ = (
        UniqueConstraint("student_id", "month", "year", name="uq_payment_period"),
        CheckConstraint("month BETWEEN 1 AND 12", name="ck_payment_month"),
        CheckConstraint("amount > 0", name="ck_payment_amount"),
    )

    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="RESTRICT"), nullable=False)
    month = Column(Integer, nullable=False)
    year = Column(Integer, nullable=False)
    amount = Column(Numeric(10, 2), nullable=False)
    status = Column(Enum(PaymentStatus, name="payment_status"), nullable=False, default=PaymentStatus.PENDING)
    receipt_path = Column(String(500), nullable=True)
    paid_at = Column(DateTime(timezone=True), nullable=True)

    student = relationship("Student")

class Enrollment(Base):
    __tablename__ = "enrollments"
    __table_args__ = (
        UniqueConstraint(
            "contact_phone", "first_name", "schedule_id", "date",
            name="uq_enrollment",
        ),
        CheckConstraint(
            "NOT needs_skates OR shoe_size IS NOT NULL",
            name="ck_enrollment_shoe_size",
        ),
    )

    id = Column(Integer, primary_key=True)

    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    birth_date = Column(Date, nullable=False)
    contact_name = Column(String(100), nullable=False)
    contact_phone = Column(String(30), nullable=False)
    email = Column(String(255), nullable=True)

    schedule_id = Column(Integer, ForeignKey("schedules.id", ondelete="RESTRICT"), nullable=False)
    date = Column(Date, nullable=False)
    status = Column(Enum(EnrollmentStatus, name="enrollment_status"), nullable=False, default=EnrollmentStatus.PENDING)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    needs_skates = Column(Boolean, nullable=False, default=False, server_default=false())
    shoe_size = Column(Integer, nullable=True)  # talle de calzado, solo si necesita patines


    student_id = Column(Integer, ForeignKey("students.id", ondelete="SET NULL"), nullable=True)

    schedule = relationship("Schedule")
    student = relationship("Student")



#La familia completa el formulario y se crea solo la solicitud.
#La alumna viene a la clase de prueba y la marcan como ATTENDED o NO_SHOW.
#Si sigue, la dueña o la profesora crea el User y el Student, con una contraseña temporal.
#Se completa student_id, para saber qué solicitud terminó en inscripción.

class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(Integer, primary_key=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    category = Column(Enum(Category, name="category"), nullable=True)  # vacío = todas
    teacher_id = Column(Integer, ForeignKey("teachers.id", ondelete="RESTRICT"), nullable=False)
    published_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    teacher = relationship("Teacher")


class AnnouncementRead(Base):
    __tablename__ = "announcement_reads"
    __table_args__ = (
        UniqueConstraint("announcement_id", "student_id", name="uq_announcement_read"),
    )

    id = Column(Integer, primary_key=True)
    announcement_id = Column(Integer, ForeignKey("announcements.id", ondelete="CASCADE"), nullable=False)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    read_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    announcement = relationship("Announcement")
    student = relationship("Student")