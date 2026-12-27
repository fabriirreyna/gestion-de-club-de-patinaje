import enum

class UserRole(str, enum.Enum):
    ALUMNA = "ALUMNA"
    PROFESORA = "PROFESORA"
    DIRECTORA = "DIRECTORA"

class StudentStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"

class Category(str, enum.Enum):
    INICIACION = "iniciacion"
    INFANTIL = "infantil"
    JUVENIL = "juvenil"

class Weekday(int, enum.Enum):
    MONDAY = 1
    TUESDAY = 2
    WEDNESDAY = 3
    THURSDAY = 4
    FRIDAY = 5
    SATURDAY = 6

class PaymentStatus(str, enum.Enum):
    PENDING = "PENDING"
    PAID = "PAID"

class ActivityType(str, enum.Enum):
    CLASE = "clase"
    LIGA = "liga"
    AMISTOSO = "amistoso"
    CLINICA = "clinica"
    MUESTRA = "muestra"
    FERIADO = "feriado"
    PRUEBA = "prueba"

class EnrollmentStatus(str, enum.Enum):
    PENDING = "PENDING"
    CONFIRMED = "CONFIRMED"
    ATTENDED = "ATTENDED"
    NO_SHOW = "NO_SHOW"
    CANCELLED = "CANCELLED"