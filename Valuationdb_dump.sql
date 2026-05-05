CREATE DATABASE  IF NOT EXISTS `valuationdb` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `valuationdb`;
-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: valuationdb
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admin_action_log`
--

DROP TABLE IF EXISTS `admin_action_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_action_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `admin_id` int NOT NULL,
  `entity_type` varchar(50) NOT NULL,
  `entity_id` int NOT NULL,
  `action` varchar(100) NOT NULL,
  `old_value` text,
  `new_value` text,
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_entity` (`entity_type`,`entity_id`),
  KEY `idx_admin` (`admin_id`),
  KEY `idx_time` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin_action_log`
--

LOCK TABLES `admin_action_log` WRITE;
/*!40000 ALTER TABLE `admin_action_log` DISABLE KEYS */;
INSERT INTO `admin_action_log` VALUES (1,4,'valuer_registration',1,'STATUS_APPROVE','{\"status\":\"pending\"}','{\"status\":\"approved\"}',NULL,'2026-02-22 16:24:07'),(2,6,'valuer_registration',2,'PAYMENT_VERIFY','{\"payment_status\":\"uploaded\"}','{\"payment_status\":\"verified\"}',NULL,'2026-05-03 16:25:09'),(3,6,'valuer_registration',2,'STATUS_APPROVE','{\"status\":\"under_review\"}','{\"status\":\"approved\"}',NULL,'2026-05-03 16:25:13');
/*!40000 ALTER TABLE `admin_action_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_registrations`
--

DROP TABLE IF EXISTS `customer_registrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_registrations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `cin` varchar(50) DEFAULT NULL,
  `gst` varchar(50) DEFAULT NULL,
  `organization` varchar(255) DEFAULT NULL,
  `valuation_size` varchar(50) NOT NULL,
  `num_employees` varchar(50) NOT NULL,
  `purpose` varchar(100) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_registrations`
--

LOCK TABLES `customer_registrations` WRITE;
/*!40000 ALTER TABLE `customer_registrations` DISABLE KEYS */;
INSERT INTO `customer_registrations` VALUES (1,'aaaaaa','msreward112@gmail.com','1234567890','','','org','Small','0-100','Plant and Machinery','2026-05-03 16:34:37');
/*!40000 ALTER TABLE `customer_registrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `email_verification_tokens`
--

DROP TABLE IF EXISTS `email_verification_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_verification_tokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `idx_token` (`token`),
  KEY `idx_user` (`user_id`),
  CONSTRAINT `email_verification_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `email_verification_tokens`
--

LOCK TABLES `email_verification_tokens` WRITE;
/*!40000 ALTER TABLE `email_verification_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `email_verification_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_nbfcs`
--

DROP TABLE IF EXISTS `master_nbfcs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `master_nbfcs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nbfc_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nbfc_name` (`nbfc_name`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_nbfcs`
--

LOCK TABLES `master_nbfcs` WRITE;
/*!40000 ALTER TABLE `master_nbfcs` DISABLE KEYS */;
INSERT INTO `master_nbfcs` VALUES (1,'ECL Finance Limited'),(2,'IFCI Limited'),(3,'India Mortgage Guarantee Corporation Pvt. Ltd. (IMGC)'),(4,'India Renewable Energy Development Agency Ltd., IREDA'),(5,'L&T Finance Limited'),(6,'NATIONAL MINORITIES DEVELOPMENT & FINANCE CORPORATION'),(7,'NeoGrowth Credit Private Limited'),(8,'Poonawalla Fincorp Limited'),(9,'Power Finance Corporation Limited'),(10,'REPCO Bank Ltd.'),(11,'Repco Home Finance Limited'),(12,'SK Finance Limited'),(13,'Tata Capital Financial Services Limited');
/*!40000 ALTER TABLE `master_nbfcs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_private_banks`
--

DROP TABLE IF EXISTS `master_private_banks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `master_private_banks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bank_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `bank_name` (`bank_name`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_private_banks`
--

LOCK TABLES `master_private_banks` WRITE;
/*!40000 ALTER TABLE `master_private_banks` DISABLE KEYS */;
INSERT INTO `master_private_banks` VALUES (1,'AXIS Bank Ltd.'),(2,'Bandhan Bank Limited'),(3,'CSB Bank Ltd.'),(4,'DCB Bank Ltd.'),(5,'Dhanlaxmi Bank Ltd.'),(6,'HDFC Bank Ltd.'),(7,'ICICI Bank Limited'),(8,'IDBI Bank Limited'),(9,'IDFC First Bank Ltd'),(10,'IndusInd Bank Limited'),(11,'Karnataka Bank Ltd.'),(12,'Kotak Mahindra Bank Limited'),(13,'RBL Bank Ltd'),(14,'Tamilnad Mercantile Bank Ltd.'),(15,'The Federal Bank Ltd.'),(16,'The Jammu & Kashmir Bank Ltd.'),(17,'The Karur Vysya Bank Ltd.'),(18,'The Nainital Bank Ltd.'),(19,'The South Indian Bank Ltd.'),(20,'Yes Bank Limited');
/*!40000 ALTER TABLE `master_private_banks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_private_insurance`
--

DROP TABLE IF EXISTS `master_private_insurance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `master_private_insurance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `company_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `company_name` (`company_name`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_private_insurance`
--

LOCK TABLES `master_private_insurance` WRITE;
/*!40000 ALTER TABLE `master_private_insurance` DISABLE KEYS */;
INSERT INTO `master_private_insurance` VALUES (1,'Bajaj Allianz General'),(2,'Cholamandalam MS General'),(3,'HDFC Ergo General'),(4,'ICICI Lombard General'),(5,'IFFCO-Tokio General'),(6,'Reliance General'),(7,'Royal Sundaram General'),(8,'SBI General'),(9,'Tata AIG General'),(10,'Universal Sompo General');
/*!40000 ALTER TABLE `master_private_insurance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_psu_banks`
--

DROP TABLE IF EXISTS `master_psu_banks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `master_psu_banks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bank_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `bank_name` (`bank_name`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_psu_banks`
--

LOCK TABLES `master_psu_banks` WRITE;
/*!40000 ALTER TABLE `master_psu_banks` DISABLE KEYS */;
INSERT INTO `master_psu_banks` VALUES (1,'Bank of Baroda'),(2,'Bank Of India'),(3,'Canara Bank'),(4,'Central Bank of India'),(5,'Indian Bank'),(6,'Indian Overseas Bank'),(7,'Punjab & Sind Bank'),(8,'Punjab National Bank'),(9,'State Bank of India'),(10,'UCO Bank'),(11,'Union Bank of India');
/*!40000 ALTER TABLE `master_psu_banks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_psu_insurance`
--

DROP TABLE IF EXISTS `master_psu_insurance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `master_psu_insurance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `company_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `company_name` (`company_name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_psu_insurance`
--

LOCK TABLES `master_psu_insurance` WRITE;
/*!40000 ALTER TABLE `master_psu_insurance` DISABLE KEYS */;
INSERT INTO `master_psu_insurance` VALUES (2,'The New India Assurance Company Limited'),(1,'The Oriental Insurance Company Limited'),(3,'United India Insurance Company Limited');
/*!40000 ALTER TABLE `master_psu_insurance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_rvo_list`
--

DROP TABLE IF EXISTS `master_rvo_list`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `master_rvo_list` (
  `id` int NOT NULL AUTO_INCREMENT,
  `rvo_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rvo_name` (`rvo_name`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_rvo_list`
--

LOCK TABLES `master_rvo_list` WRITE;
/*!40000 ALTER TABLE `master_rvo_list` DISABLE KEYS */;
INSERT INTO `master_rvo_list` VALUES (12,'All India Valuers Association'),(13,'Assessors and Registered Valuers foundation'),(8,'CEV Integral Appraisers Foundation'),(7,'CVSRTA Registered Valuers Association'),(9,'Divya Jyoti Valuers Foundation'),(5,'ICAI Registered Valuers Organisation'),(4,'ICMAI Registered Valuers Organisation'),(3,'IIV India registered Valuers Foundation'),(11,'International Business Valuers Association'),(2,'IOV Registered Valuers Foundation'),(10,'Nandadeep Valuers Foundation'),(6,'PVAI Valuation Professional Organisation'),(1,'RVO Estate Managers and Appraisers Foundation');
/*!40000 ALTER TABLE `master_rvo_list` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_states_zones`
--

DROP TABLE IF EXISTS `master_states_zones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `master_states_zones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `state_name` varchar(100) NOT NULL,
  `state_code` char(2) NOT NULL,
  `zone` char(1) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `state_name` (`state_name`),
  UNIQUE KEY `state_code` (`state_code`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_states_zones`
--

LOCK TABLES `master_states_zones` WRITE;
/*!40000 ALTER TABLE `master_states_zones` DISABLE KEYS */;
INSERT INTO `master_states_zones` VALUES (1,'Punjab','PB','N'),(2,'Haryana','HR','N'),(3,'Himachal Pradesh','HP','N'),(4,'Uttar Pradesh','UP','N'),(5,'Uttarakhand','UK','N'),(6,'Delhi','DL','N'),(7,'Jammu & Kashmir','JK','N'),(8,'Chandigarh','CH','N'),(9,'Rajasthan','RJ','N'),(10,'Andhra Pradesh','AP','S'),(11,'Telangana','TS','S'),(12,'Tamil Nadu','TN','S'),(13,'Karnataka','KA','S'),(14,'Kerala','KL','S'),(15,'Puducherry','PY','S'),(16,'West Bengal','WB','E'),(17,'Assam','AS','E'),(18,'Odisha','OD','E'),(19,'Bihar','BR','E'),(20,'Jharkhand','JH','E'),(21,'Manipur','MN','E'),(22,'Meghalaya','ML','E'),(23,'Nagaland','NL','E'),(24,'Tripura','TR','E'),(25,'Sikkim','SK','E'),(26,'Arunachal Pradesh','AR','E'),(27,'Mizoram','MZ','E'),(28,'Maharashtra','MH','W'),(29,'Gujarat','GJ','W'),(30,'Goa','GA','W'),(31,'Madhya Pradesh','MP','W'),(32,'Chhattisgarh','CG','W');
/*!40000 ALTER TABLE `master_states_zones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `membership_fees`
--

DROP TABLE IF EXISTS `membership_fees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `membership_fees` (
  `id` int NOT NULL AUTO_INCREMENT,
  `plan_name` varchar(100) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` varchar(10) DEFAULT 'INR',
  `description` text,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `membership_fees`
--

LOCK TABLES `membership_fees` WRITE;
/*!40000 ALTER TABLE `membership_fees` DISABLE KEYS */;
INSERT INTO `membership_fees` VALUES (1,'Standard Membership',5000.00,'INR','Annual ValuerOne membership fee. Payment by cheque payable to ValuerOne.',1,'2026-02-22 15:56:09');
/*!40000 ALTER TABLE `membership_fees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mobile_otp_tokens`
--

DROP TABLE IF EXISTS `mobile_otp_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mobile_otp_tokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `mobile` varchar(15) NOT NULL,
  `otp` varchar(10) NOT NULL,
  `expires_at` datetime NOT NULL,
  `is_used` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_mobile` (`mobile`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mobile_otp_tokens`
--

LOCK TABLES `mobile_otp_tokens` WRITE;
/*!40000 ALTER TABLE `mobile_otp_tokens` DISABLE KEYS */;
INSERT INTO `mobile_otp_tokens` VALUES (1,'7878963122','282572','2026-02-19 20:24:23',1,'2026-02-19 14:44:23'),(2,'8909765643','708060','2026-05-03 21:54:07',1,'2026-05-03 16:14:07');
/*!40000 ALTER TABLE `mobile_otp_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `is_used` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `idx_token` (`token`),
  KEY `idx_user` (`user_id`),
  CONSTRAINT `password_reset_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
INSERT INTO `password_reset_tokens` VALUES (1,2,'4fd5a1ed2953dcc4239302fa56d38ee5a3c0b6d33b3aac559d65a29d71d65093','2026-02-04 13:25:01',0,'2026-02-04 06:55:01'),(2,3,'77444bb573d89779a2ad1f04cba1d1153f1156df2ceba1121a6c6b67def507c9','2026-02-04 13:31:16',1,'2026-02-04 07:01:16');
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reference_number_sequences`
--

DROP TABLE IF EXISTS `reference_number_sequences`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reference_number_sequences` (
  `id` int NOT NULL AUTO_INCREMENT,
  `zone` char(1) NOT NULL,
  `state_code` char(2) NOT NULL,
  `last_sequence` int DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_zone_state` (`zone`,`state_code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reference_number_sequences`
--

LOCK TABLES `reference_number_sequences` WRITE;
/*!40000 ALTER TABLE `reference_number_sequences` DISABLE KEYS */;
INSERT INTO `reference_number_sequences` VALUES (1,'W','GJ',1),(2,'S','KA',1);
/*!40000 ALTER TABLE `reference_number_sequences` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `token` varchar(500) NOT NULL,
  `device_info` varchar(255) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `is_revoked` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `idx_token` (`token`),
  KEY `idx_user` (`user_id`),
  CONSTRAINT `refresh_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES (1,1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTc3MDE4NjI5NCwiZXhwIjoxNzcwNzkxMDk0fQ.G3JEA4m80ClchUMdJG1g5Dgrt0pQrLD3xo2gjFgIWVg','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36','::1','2026-02-11 11:54:55',1,'2026-02-04 06:24:54'),(2,2,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImlhdCI6MTc3MDE4ODA0NiwiZXhwIjoxNzcwNzkyODQ2fQ.JyaT7VSKYh74m11edlt3Hcpz7-wbeQrsEMROa_V3QD0','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36','::1','2026-02-11 12:24:07',1,'2026-02-04 06:54:06'),(3,3,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMsImlhdCI6MTc3MDE4ODQxNywiZXhwIjoxNzcwNzkzMjE3fQ.W2ExYZpulG56oPURBg8os42VGMsLDeeRdUk7_-xbvV0','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36','::1','2026-02-11 12:30:18',1,'2026-02-04 07:00:17'),(4,1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTc3MDg5MzAxMSwiZXhwIjoxNzcxNDk3ODExfQ.jSG_vxy4RfIWZ36OC9I_2DMaCLHxUWtsRXtZeJAGz0I','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36','::1','2026-02-19 16:13:32',1,'2026-02-12 10:43:31'),(5,1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTc3MDg5NTE1NiwiZXhwIjoxNzcxNDk5OTU2fQ.fcoDTHfvraOEAP9ezgiUWE3zzG7pka3d_6dHnvCfgYg','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36','::1','2026-02-19 16:49:17',1,'2026-02-12 11:19:16'),(6,1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTc3MTA3MjM1MiwiZXhwIjoxNzcxNjc3MTUyfQ.W_mAEemPTuFBLoy1c-eqcm4fzx_oWUhTynXlQnKGoqQ','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36','::1','2026-02-21 18:02:32',1,'2026-02-14 12:32:32'),(7,1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTc3MTA3MjgzNSwiZXhwIjoxNzcxNjc3NjM1fQ.C-9SLyq2saR_PMKtH70Age4B8B0GGvcmda4ioNgdGs4','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36','::1','2026-02-21 18:10:36',1,'2026-02-14 12:40:35'),(8,1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTc3MTA3MzExNiwiZXhwIjoxNzcxNjc3OTE2fQ.IsxeDBKWmFoe4Nea9hrDrwlIWfucosIIYdL2DEG3FXA','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36','::1','2026-02-21 18:15:16',0,'2026-02-14 12:45:16'),(9,1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTc3MTc3NjM2NCwiZXhwIjoxNzcyMzgxMTY0fQ.B6cDonR5mXyZo4khi0vYuTj-g6JnJKPxqorLzxDRhCY','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36','::1','2026-03-01 21:36:05',1,'2026-02-22 16:06:04'),(10,4,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjQsImlhdCI6MTc3MTc3NzQyNywiZXhwIjoxNzcyMzgyMjI3fQ.B7E6lcL5z5tR-l7hRS8ZsDSXC6rnnmlSzXWVHAokwyc','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36','::1','2026-03-01 21:53:47',0,'2026-02-22 16:23:47'),(11,1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImlhdCI6MTc3MTc3ODg3NCwiZXhwIjoxNzcyMzgzNjc0fQ.LLn-na35lwUzAx8YUtZbLJFGAjudin5ZVv2zK6mvSyc','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36','::1','2026-03-01 22:17:55',0,'2026-02-22 16:47:54'),(12,5,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjUsImlhdCI6MTc3NzgyMTYyOSwiZXhwIjoxNzc4NDI2NDI5fQ.diBYIl1WdUVK951G5nPQ6Z4JdfHPCR8ObWhRxgkUQuo','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36','::1','2026-05-10 20:50:30',1,'2026-05-03 15:20:29'),(13,6,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjYsImlhdCI6MTc3NzgyNDYxMCwiZXhwIjoxNzc4NDI5NDEwfQ.yNcp0Oehvi6qlQ638OC5WA12slk51B482QtVA43fcro','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36','::1','2026-05-10 21:40:11',1,'2026-05-03 16:10:10'),(14,7,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjcsImlhdCI6MTc3NzgyNDc0OSwiZXhwIjoxNzc4NDI5NTQ5fQ.E7Fx15I4V1RqpG5bQqs5W7iVvL4RXlEELLtyDMyjbCs','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36','::1','2026-05-10 21:42:30',1,'2026-05-03 16:12:29'),(15,6,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjYsImlhdCI6MTc3NzgyNTQ1NCwiZXhwIjoxNzc4NDMwMjU0fQ.S57-R0gRPK1OudSVYQiUIWBG859cbJiTP-AYPyRUtGM','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36','::1','2026-05-10 21:54:14',1,'2026-05-03 16:24:14'),(16,7,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjcsImlhdCI6MTc3NzgyNTU5MiwiZXhwIjoxNzc4NDMwMzkyfQ.TIt-l76WEotvSmF5Lv0QuTunqWVkdRSdPSmEMQ8O1a8','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36','::1','2026-05-10 21:56:33',1,'2026-05-03 16:26:32'),(17,8,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjgsImlhdCI6MTc3NzgyNTc1MiwiZXhwIjoxNzc4NDMwNTUyfQ.CtAfwxUirkPpFY3chpzXGROgyA4YmNWW-WlfTXyQA6Y','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36','::1','2026-05-10 21:59:12',1,'2026-05-03 16:29:12'),(18,6,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjYsImlhdCI6MTc3NzgyNjE4OSwiZXhwIjoxNzc4NDMwOTg5fQ.oIl9BQh-JS131FBM19Z0IyHIiPgfItdDB_ThFj8BHF0','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36','::1','2026-05-10 22:06:30',0,'2026-05-03 16:36:29');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `mobile` varchar(15) DEFAULT NULL,
  `mobile_verified` tinyint(1) DEFAULT '0',
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `is_email_verified` tinyint(1) DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `oauth_provider` varchar(50) DEFAULT NULL,
  `oauth_id` varchar(255) DEFAULT NULL,
  `profile_image` varchar(500) DEFAULT NULL,
  `failed_login_attempts` int DEFAULT '0',
  `locked_until` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `last_login_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_email` (`email`),
  KEY `idx_oauth` (`oauth_provider`,`oauth_id`),
  KEY `idx_mobile` (`mobile`),
  KEY `idx_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'user','user',NULL,0,'user@gmail.com','$2b$12$AMBes/4O2sIGdNZ7Bfgs7Oz0JlldLsBd7AU0UBy.b9c.0xYBEhk1G',1,1,'local',NULL,NULL,0,NULL,'2026-02-04 06:22:38','2026-02-22 16:47:54','2026-02-22 22:17:54'),(2,'admin','user',NULL,0,'welole5158@helesco.com','$2b$12$Z35uEADta7QmiMpQY6eiqe8rh0wtCsGH0pCsFlShxxAiv9RoxJdbe',1,1,'local',NULL,NULL,1,NULL,'2026-02-04 06:53:15','2026-05-03 15:17:30','2026-02-04 12:24:06'),(3,'jay','user',NULL,0,'tirthpatelwildmine@gmail.com','$2b$12$DLUmZS6uOVE5JBi7MUr6weAvk8Sa1zDntR3xwJf9dBS6t9pbiXHQ.',1,1,'local',NULL,NULL,0,NULL,'2026-02-04 07:00:06','2026-02-04 07:13:54','2026-02-04 12:30:17'),(4,'admin','admin',NULL,0,'admin@valuerone.com','$2b$12$RyM5UA9e2wbRk3Y5diOFQOaeJuGyEIL.0ZbV6nFfJ.00aTZjEUg5q',1,1,'local',NULL,NULL,5,'2026-05-03 22:08:43','2026-02-22 15:56:06','2026-05-03 16:08:42','2026-02-22 21:53:47'),(5,'usertest','admin',NULL,0,'msrewardacc1@gmail.com','$2b$12$8D44flCbTeF4fZhHBrUU4e8N1F3LJX6aNmpCZsfPGlrzPrvqGN8EK',1,1,'local',NULL,NULL,0,NULL,'2026-05-03 15:19:15','2026-05-03 15:23:29','2026-05-03 20:50:29'),(6,'admin testing','admin',NULL,0,'msreward2@gmail.com','$2b$12$2OO8X5Eya1zEFjZ.dZpxk.hFDnZ53AlmlSHmHP7rCCk0VjTbC7CD2',1,1,'local',NULL,NULL,0,NULL,'2026-05-03 16:09:19','2026-05-03 16:36:29','2026-05-03 22:06:29'),(7,'valuertest','user',NULL,0,'msreward3@gmail.com','$2b$12$vhcOD0vHJOMescXRHg7Qie8aPumdIKDmwmyauXhZZcOffy50cSx.K',1,1,'local',NULL,NULL,0,NULL,'2026-05-03 16:12:15','2026-05-03 16:26:32','2026-05-03 21:56:32'),(8,'usertest','user',NULL,0,'msrewar5@gmail.com','$2b$12$9XryzIqixQNWXsZ5VFpkw.hpaT0dEMWwmBgC3CoSUPsbDRk0NTNue',1,1,'local',NULL,NULL,0,NULL,'2026-05-03 16:28:37','2026-05-03 16:29:12','2026-05-03 21:59:12');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `valuation_registrations`
--

DROP TABLE IF EXISTS `valuation_registrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `valuation_registrations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `property_type` varchar(50) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `location` text NOT NULL,
  `property_name` varchar(255) NOT NULL,
  `institution` varchar(255) DEFAULT NULL,
  `certificate_path` varchar(255) NOT NULL,
  `certificate_type` varchar(100) DEFAULT NULL,
  `pan` varchar(20) DEFAULT NULL,
  `aadhar` varchar(20) DEFAULT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `valuation_registrations`
--

LOCK TABLES `valuation_registrations` WRITE;
/*!40000 ALTER TABLE `valuation_registrations` DISABLE KEYS */;
INSERT INTO `valuation_registrations` VALUES (1,'Land and Buildings','Kadi','','Near the Dmart Shop N0 -21, Kadi , Gujrat','Shop','Bank ','uploads\\certificate_upload-1770186757202.jpeg','Random Photo ','','','1111111111','lepita1888@rograc.com','2026-02-04 06:32:37'),(2,'Land and Buildings','gandhinagar','gujrat','land','localland','court','uploads\\certificate_upload-1770895613929.jpg','land based','','','1111111111','qqq@gmail.com','2026-02-12 11:26:54'),(3,'Finance','ahambdabad','gujrat','science city','land','land','uploads\\certificate_upload-1771072958969.jpg','land certi','','','1111111111','user@gmail.com','2026-02-14 12:42:39'),(4,'Land and Buildings','mumbai','maharastra','new mumbai','it office ','buildings ','uploads\\certificate_upload-1771073188276.jpg','certi','','','1234567890','user@gmail.com','2026-02-14 12:46:28');
/*!40000 ALTER TABLE `valuation_registrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `valuer_bank_empanelments`
--

DROP TABLE IF EXISTS `valuer_bank_empanelments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `valuer_bank_empanelments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `valuer_id` int NOT NULL,
  `institution_type` enum('PSU Bank','Private Bank','NBFC','ARC','PSU Insurance','Private Insurance','Govt/Court/Other') NOT NULL,
  `institution_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_valuer` (`valuer_id`),
  KEY `idx_institution` (`institution_name`),
  CONSTRAINT `valuer_bank_empanelments_ibfk_1` FOREIGN KEY (`valuer_id`) REFERENCES `valuer_registrations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `valuer_bank_empanelments`
--

LOCK TABLES `valuer_bank_empanelments` WRITE;
/*!40000 ALTER TABLE `valuer_bank_empanelments` DISABLE KEYS */;
INSERT INTO `valuer_bank_empanelments` VALUES (1,1,'PSU Bank','Bank of Baroda'),(2,1,'PSU Insurance','The New India Assurance Company Limited'),(3,1,'Private Insurance','HDFC Ergo General'),(4,2,'PSU Bank','Bank of Baroda'),(5,2,'Private Bank','CSB Bank Ltd.'),(6,2,'NBFC','India Renewable Energy Development Agency Ltd., IREDA'),(7,2,'PSU Insurance','The Oriental Insurance Company Limited'),(8,2,'Private Insurance','IFFCO-Tokio General');
/*!40000 ALTER TABLE `valuer_bank_empanelments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `valuer_district_coverage`
--

DROP TABLE IF EXISTS `valuer_district_coverage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `valuer_district_coverage` (
  `id` int NOT NULL AUTO_INCREMENT,
  `valuer_id` int NOT NULL,
  `district_name` varchar(100) NOT NULL,
  `state_name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_valuer` (`valuer_id`),
  CONSTRAINT `valuer_district_coverage_ibfk_1` FOREIGN KEY (`valuer_id`) REFERENCES `valuer_registrations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `valuer_district_coverage`
--

LOCK TABLES `valuer_district_coverage` WRITE;
/*!40000 ALTER TABLE `valuer_district_coverage` DISABLE KEYS */;
/*!40000 ALTER TABLE `valuer_district_coverage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `valuer_ibbi_memberships`
--

DROP TABLE IF EXISTS `valuer_ibbi_memberships`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `valuer_ibbi_memberships` (
  `id` int NOT NULL AUTO_INCREMENT,
  `valuer_id` int NOT NULL,
  `category` enum('Individual','Entity') NOT NULL,
  `asset_class` enum('Land & Building','Plant & Machinery','Securities / Financial Assets') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_valuer` (`valuer_id`),
  CONSTRAINT `valuer_ibbi_memberships_ibfk_1` FOREIGN KEY (`valuer_id`) REFERENCES `valuer_registrations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `valuer_ibbi_memberships`
--

LOCK TABLES `valuer_ibbi_memberships` WRITE;
/*!40000 ALTER TABLE `valuer_ibbi_memberships` DISABLE KEYS */;
INSERT INTO `valuer_ibbi_memberships` VALUES (1,1,'Individual','Land & Building'),(2,2,'Individual','Land & Building');
/*!40000 ALTER TABLE `valuer_ibbi_memberships` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `valuer_registrations`
--

DROP TABLE IF EXISTS `valuer_registrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `valuer_registrations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `reference_number` varchar(20) DEFAULT NULL,
  `full_name` varchar(255) NOT NULL,
  `father_or_signatory_name` varchar(255) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('Male','Female','Other') DEFAULT NULL,
  `profile_photo` varchar(500) DEFAULT NULL,
  `pan_number` varchar(20) NOT NULL,
  `mobile` varchar(15) NOT NULL,
  `email` varchar(255) NOT NULL,
  `office_address` text,
  `area` varchar(100) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `district` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `pin_code` varchar(10) DEFAULT NULL,
  `map_latitude` decimal(10,8) DEFAULT NULL,
  `map_longitude` decimal(11,8) DEFAULT NULL,
  `years_of_experience` int DEFAULT NULL,
  `assignments_completed_range` varchar(50) DEFAULT NULL,
  `avg_ticket_size` varchar(100) DEFAULT NULL,
  `coverage_type` enum('Pan-India','Regional','Local') DEFAULT NULL,
  `primary_state` varchar(100) DEFAULT NULL,
  `willing_outstation` tinyint(1) DEFAULT '0',
  `willing_emergency` tinyint(1) DEFAULT '0',
  `willing_pan_india_travel` tinyint(1) DEFAULT '0',
  `preferred_fee_band` varchar(100) DEFAULT NULL,
  `assignment_size` enum('Small','Medium','Large') DEFAULT NULL,
  `turnaround_time` enum('24-48 hrs','3-5 days','Custom') DEFAULT NULL,
  `payment_modes` varchar(255) DEFAULT NULL,
  `status` enum('pending','under_review','approved','rejected') NOT NULL DEFAULT 'pending',
  `rejection_reason` text,
  `admin_notes` text,
  `reviewed_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `payment_check_photo` varchar(500) DEFAULT NULL,
  `payment_amount` decimal(10,2) DEFAULT NULL,
  `payment_date` date DEFAULT NULL,
  `payment_bank` varchar(255) DEFAULT NULL,
  `payment_cheque_number` varchar(100) DEFAULT NULL,
  `payment_status` enum('pending','uploaded','verified','rejected') NOT NULL DEFAULT 'pending',
  `payment_rejection_reason` text,
  `payment_uploaded_at` datetime DEFAULT NULL,
  `payment_verified_at` datetime DEFAULT NULL,
  `payment_verified_by` int DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `pan_number` (`pan_number`),
  UNIQUE KEY `mobile` (`mobile`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `reference_number` (`reference_number`),
  KEY `idx_pan` (`pan_number`),
  KEY `idx_mobile` (`mobile`),
  KEY `idx_email` (`email`),
  KEY `idx_reference` (`reference_number`),
  KEY `idx_state` (`state`),
  KEY `idx_status` (`status`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `valuer_registrations`
--

LOCK TABLES `valuer_registrations` WRITE;
/*!40000 ALTER TABLE `valuer_registrations` DISABLE KEYS */;
INSERT INTO `valuer_registrations` VALUES (1,NULL,'WGJ0001','kutkut','bvu','2004-05-19','Male','uploads\\profile_photo-1771512583360-979506473.jpg','ABCDE1234F','7878963122','msrewaracc001@gmail.com','gujrat','gandhinager','gandhinagsr','gandhinagar','Gujarat','382421',23.78560000,56.89670000,4,'10-50','₹10-50 Lakhs','Local','Gujarat',0,0,0,'7000','Small','24-48 hrs','Cheque','approved',NULL,NULL,4,'2026-02-22 21:54:07',NULL,NULL,NULL,NULL,NULL,'pending',NULL,NULL,NULL,NULL,0,'2026-02-19 14:49:43','2026-02-22 16:24:07'),(2,7,'SKA0001','aaaaaa','aaaaaa','2006-10-03','Male','uploads\\profile_photo-1777824968592-290577258.jpg','ABCDE1234G','8909765643','msreward3@gmail.com','aaaaaaaaaaaaaaaaaa','aaaaa','city','districy','Kerala','112233',NULL,NULL,2,'10-50','Below ₹10 Lakhs','Pan-India','Karnataka',1,0,1,NULL,'Small','24-48 hrs','Cheque','approved',NULL,NULL,6,'2026-05-03 21:55:13','uploads\\payment_check_photo-1777825004902-772344844.jpg',5000.00,'2026-05-03','sbi','345678','verified',NULL,'2026-05-03 21:46:44','2026-05-03 21:55:09',6,0,'2026-05-03 16:16:08','2026-05-03 16:25:13');
/*!40000 ALTER TABLE `valuer_registrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `valuer_rvo_memberships`
--

DROP TABLE IF EXISTS `valuer_rvo_memberships`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `valuer_rvo_memberships` (
  `id` int NOT NULL AUTO_INCREMENT,
  `valuer_id` int NOT NULL,
  `rvo_name` varchar(255) NOT NULL,
  `membership_number` varchar(100) DEFAULT NULL,
  `validity_date` date DEFAULT NULL,
  `certificate_path` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_valuer` (`valuer_id`),
  CONSTRAINT `valuer_rvo_memberships_ibfk_1` FOREIGN KEY (`valuer_id`) REFERENCES `valuer_registrations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `valuer_rvo_memberships`
--

LOCK TABLES `valuer_rvo_memberships` WRITE;
/*!40000 ALTER TABLE `valuer_rvo_memberships` DISABLE KEYS */;
INSERT INTO `valuer_rvo_memberships` VALUES (1,1,'Assessors and Registered Valuers foundation','001','2026-10-19','uploads\\membership_certificate-1771512583372-664600418.jpg');
/*!40000 ALTER TABLE `valuer_rvo_memberships` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `valuer_secondary_states`
--

DROP TABLE IF EXISTS `valuer_secondary_states`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `valuer_secondary_states` (
  `id` int NOT NULL AUTO_INCREMENT,
  `valuer_id` int NOT NULL,
  `state_name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_valuer` (`valuer_id`),
  CONSTRAINT `valuer_secondary_states_ibfk_1` FOREIGN KEY (`valuer_id`) REFERENCES `valuer_registrations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `valuer_secondary_states`
--

LOCK TABLES `valuer_secondary_states` WRITE;
/*!40000 ALTER TABLE `valuer_secondary_states` DISABLE KEYS */;
INSERT INTO `valuer_secondary_states` VALUES (1,1,'Delhi'),(2,2,'Arunachal Pradesh');
/*!40000 ALTER TABLE `valuer_secondary_states` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `valuer_speciality_areas`
--

DROP TABLE IF EXISTS `valuer_speciality_areas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `valuer_speciality_areas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `valuer_id` int NOT NULL,
  `asset_class` varchar(50) NOT NULL,
  `speciality` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_valuer` (`valuer_id`),
  KEY `idx_class` (`asset_class`),
  CONSTRAINT `valuer_speciality_areas_ibfk_1` FOREIGN KEY (`valuer_id`) REFERENCES `valuer_registrations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `valuer_speciality_areas`
--

LOCK TABLES `valuer_speciality_areas` WRITE;
/*!40000 ALTER TABLE `valuer_speciality_areas` DISABLE KEYS */;
INSERT INTO `valuer_speciality_areas` VALUES (1,1,'Land & Building','Residential Property'),(2,2,'Land & Building','Commercial Property'),(3,2,'Plant & Machinery','Chemical & Petrochemical Plants'),(4,2,'Securities','Brand Valuation');
/*!40000 ALTER TABLE `valuer_speciality_areas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'valuationdb'
--

--
-- Dumping routines for database 'valuationdb'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-05 17:51:41
