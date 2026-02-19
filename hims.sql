-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 16, 2026 at 09:26 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `hims`
--

-- --------------------------------------------------------

--
-- Table structure for table `blood_group_master`
--

CREATE TABLE `blood_group_master` (
  `id` varchar(30) NOT NULL,
  `blood_group_name` varchar(10) NOT NULL,
  `status` enum('Active','Inactive') NOT NULL DEFAULT 'Active',
  `created_by` bigint(20) UNSIGNED NOT NULL,
  `updated_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `blood_group_master`
--

INSERT INTO `blood_group_master` (`id`, `blood_group_name`, `status`, `created_by`, `updated_by`, `created_at`, `updated_at`, `deleted_at`) VALUES
('H5ODYXGDUZJYB7LWJVQ2HTPB1BKI0Z', 'A+', 'Inactive', 1, 1, '2026-02-13 08:27:44', '2026-02-13 08:34:12', NULL),
('M5GYGNRJDQAQMVFCL68XMODLEI4KR0', 'I+', 'Active', 1, NULL, '2026-02-15 13:45:45', '2026-02-15 13:45:45', NULL),
('NL5GVDAH84G5YEMXTYA7ASWD1EITMM', 'B+', 'Active', 1, NULL, '2026-02-13 08:30:00', '2026-02-13 08:30:00', NULL),
('OPWKU188LE07DI1UCYVK0WCRHRIVNY', 'O-', 'Active', 1, NULL, '2026-02-13 08:32:50', '2026-02-13 08:32:50', NULL),
('PBQTULHBTIMEPLFOEUCLY5EC9QVHT0', 'AB+', 'Active', 1, NULL, '2026-02-13 08:30:56', '2026-02-13 08:30:56', NULL),
('RC2A82OOHTBQ0GVQUJ6FNPJPADFNNL', 'A-', 'Active', 1, 1, '2026-02-13 08:27:46', '2026-02-13 08:29:10', NULL),
('V7HMTWEJOYSDBX4N3CWPAPOCEOCLCU', 'AB-', 'Active', 1, NULL, '2026-02-13 08:31:35', '2026-02-13 08:31:35', NULL),
('VU2S1CUIKXVGZXYOWCXCFW3I3GEFUK', 'B-', 'Inactive', 1, 1, '2026-02-13 08:30:24', '2026-02-13 08:34:38', '2026-02-13 08:34:38'),
('XU0FJRZAJVHNN2BMOULZJV63JX3Q4P', 'O+', 'Active', 1, NULL, '2026-02-13 08:32:05', '2026-02-13 08:35:02', '2026-02-13 08:35:02');

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `department_master`
--

CREATE TABLE `department_master` (
  `id` varchar(30) NOT NULL,
  `department_code` varchar(20) NOT NULL,
  `department_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` varchar(36) DEFAULT NULL,
  `updated_by` varchar(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `department_master`
--

INSERT INTO `department_master` (`id`, `department_code`, `department_name`, `description`, `status`, `created_by`, `updated_by`, `created_at`, `updated_at`, `deleted_at`) VALUES
('2NKVUP00RD78DJ8NSKODTR8BQZ3CLV', 'ADM', 'Administration', NULL, 0, NULL, NULL, '2026-02-12 11:33:51', '2026-02-12 11:34:12', '2026-02-12 11:34:12'),
('9ISINEEXW0JT6QP9MIHELK83KKE4OZ', 'MED', 'Medical', NULL, 1, NULL, NULL, '2026-02-12 11:33:16', '2026-02-12 11:34:45', NULL),
('NR9DVVZ5GOFBRWQUUMUQ8XFJKWA4VQ', 'PHA', 'Pharmacy', NULL, 1, NULL, NULL, '2026-02-12 11:34:27', '2026-02-12 11:34:27', NULL),
('RQXXSO3QZQTO66G5QN0FM9EA5EIQZU', 'RAD', 'Radiology', NULL, 1, NULL, NULL, '2026-02-12 11:32:55', '2026-02-12 11:32:55', NULL),
('TVOL8IUOHWKBU9NYSYMWTUGW1HDYHS', 'NUR', 'Nursing', NULL, 0, NULL, NULL, '2026-02-12 11:33:33', '2026-02-12 11:33:33', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `designation_master`
--

CREATE TABLE `designation_master` (
  `id` char(36) NOT NULL,
  `designation_code` varchar(20) NOT NULL,
  `designation_name` varchar(100) NOT NULL,
  `department_id` char(36) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` char(36) NOT NULL,
  `updated_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `designation_master`
--

INSERT INTO `designation_master` (`id`, `designation_code`, `designation_name`, `department_id`, `description`, `status`, `created_by`, `updated_by`, `created_at`, `updated_at`, `deleted_at`) VALUES
('42f01d89-66c4-4579-889e-cc9e460f43d7', 'PHA', 'Phamacist', 'NR9DVVZ5GOFBRWQUUMUQ8XFJKWA4VQ', 'Phamacist', 0, '1', NULL, '2026-02-12 11:37:05', '2026-02-12 11:37:05', NULL),
('80dd8efc-3d2d-40c6-8f17-13e1e5db1f72', 'WAR', 'Ward Boy', '9ISINEEXW0JT6QP9MIHELK83KKE4OZ', 'Ward Boy', 0, '1', NULL, '2026-02-12 11:37:38', '2026-02-12 11:40:53', NULL),
('83c43d41-cd9d-47e3-b2bc-e7d62e9023a2', 'HEA', 'Head Nurse', 'RQXXSO3QZQTO66G5QN0FM9EA5EIQZU', 'Head Nurse', 1, '1', NULL, '2026-02-12 11:40:41', '2026-02-15 14:21:13', '2026-02-15 14:21:13'),
('a15fade3-288f-4312-99c9-183c9acaaca4', 'NUR', 'Nurse', 'RQXXSO3QZQTO66G5QN0FM9EA5EIQZU', 'Nurse in Radiology', 1, '1', NULL, '2026-02-12 11:35:35', '2026-02-12 11:37:52', '2026-02-12 11:37:52'),
('a8e61ccf-d2aa-4158-9c70-8268adc4de42', 'REC', 'Receptionist', '9ISINEEXW0JT6QP9MIHELK83KKE4OZ', 'Receptionist', 1, '1', NULL, '2026-02-12 11:40:08', '2026-02-12 11:40:08', NULL),
('c8b1cf87-bfbf-4447-bb45-fca121e74afa', 'DOC', 'Doctor', 'RQXXSO3QZQTO66G5QN0FM9EA5EIQZU', 'Specialist in Radiology', 1, '1', NULL, '2026-02-12 11:35:58', '2026-02-12 11:35:58', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `institutions`
--

CREATE TABLE `institutions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `code` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `contact_number` varchar(255) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `institution_url` varchar(255) DEFAULT NULL,
  `default_language` varchar(255) DEFAULT NULL,
  `login_template` varchar(255) DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `admin_name` varchar(255) DEFAULT NULL,
  `admin_email` varchar(255) DEFAULT NULL,
  `admin_mobile` varchar(255) DEFAULT NULL,
  `invoice_type` varchar(255) DEFAULT NULL,
  `invoice_amount` decimal(10,2) DEFAULT NULL,
  `payment_mode` varchar(255) DEFAULT NULL,
  `payment_status` varchar(255) DEFAULT NULL,
  `status` enum('Active','Inactive') NOT NULL DEFAULT 'Active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_type_master`
--

CREATE TABLE `job_type_master` (
  `id` char(36) NOT NULL,
  `job_type_code` varchar(50) NOT NULL,
  `job_type_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('Active','Inactive') NOT NULL DEFAULT 'Active',
  `display_order` int(11) DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `job_type_master`
--

INSERT INTO `job_type_master` (`id`, `job_type_code`, `job_type_name`, `description`, `status`, `display_order`, `created_by`, `updated_by`, `deleted_at`, `created_at`, `updated_at`) VALUES
('013fe6fe-296c-4a40-89ab-352662df6144', 'INT', 'Internship', 'Internships', 'Active', NULL, '1', NULL, NULL, '2026-02-13 07:50:27', '2026-02-13 07:50:27'),
('127db720-53ff-4e19-b6a6-d75f26c06829', 'TMP', 'Temporary', 'Temporary jobs', 'Inactive', NULL, '1', '1', NULL, '2026-02-13 07:50:02', '2026-02-13 07:51:37'),
('129510b4-4d8e-4a9f-91c7-ed1739a6ac01', 'CON', 'Consultant', 'Consultant', 'Inactive', NULL, '1', '1', '2026-02-13 07:51:55', '2026-02-13 07:50:48', '2026-02-13 07:51:55'),
('8314bf9d-b347-4449-bd51-a68a5d2b55d0', 'PT', 'Part-Time', 'Part Time jobs', 'Active', NULL, '1', NULL, '2026-02-15 14:19:58', '2026-02-13 07:49:06', '2026-02-15 14:19:58'),
('840786a0-512a-48c3-8637-c2b7f7c6da0a', 'FT', 'Full-Time', 'Full Time Jobs', 'Active', NULL, '1', NULL, NULL, '2026-02-13 07:47:55', '2026-02-13 07:47:55'),
('a07f8bfb-2a12-463c-b075-ad98617aa5f3', 'CNT', 'Contract', 'Contract based', 'Active', NULL, '1', NULL, '2026-02-13 07:51:49', '2026-02-13 07:49:29', '2026-02-13 07:51:49');

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_02_10_081923_create_religion_master_table', 1),
(5, '2026_02_10_103541_create_organizations_table', 1),
(6, '2026_02_11_091042_create_institutions_table', 1),
(7, '2026_02_11_103445_create_modules_table', 1),
(8, '2026_02_11_131218_create_job_type_master_table', 1),
(9, '2026_02_11_131218_create_work_status_master_table', 1),
(10, '2026_02_12_114401_create_designation_master_table', 1),
(11, '2026_02_12_133848_create_blood_group_master_table', 1),
(12, '2026_02_12_134100_create_department_master_table', 1);

-- --------------------------------------------------------

--
-- Table structure for table `modules`
--

CREATE TABLE `modules` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `module_label` varchar(255) NOT NULL,
  `module_display_name` varchar(255) NOT NULL,
  `parent_module` varchar(255) DEFAULT NULL,
  `priority` int(11) NOT NULL,
  `icon` varchar(255) NOT NULL,
  `file_url` varchar(255) NOT NULL,
  `page_name` varchar(255) NOT NULL,
  `type` varchar(255) NOT NULL,
  `access_for` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `organizations`
--

CREATE TABLE `organizations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `type` varchar(255) DEFAULT NULL,
  `registration_number` varchar(255) DEFAULT NULL,
  `gst` varchar(255) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(255) DEFAULT NULL,
  `state` varchar(255) DEFAULT NULL,
  `country` varchar(255) DEFAULT NULL,
  `pincode` varchar(255) DEFAULT NULL,
  `contact_number` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `timezone` varchar(255) DEFAULT NULL,
  `organization_url` varchar(255) DEFAULT NULL,
  `software_url` varchar(255) DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `language` varchar(255) NOT NULL DEFAULT 'English',
  `admin_name` varchar(255) DEFAULT NULL,
  `admin_email` varchar(255) DEFAULT NULL,
  `admin_mobile` varchar(255) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  `mou_copy` varchar(255) DEFAULT NULL,
  `po_number` varchar(255) DEFAULT NULL,
  `po_start_date` date DEFAULT NULL,
  `po_end_date` date DEFAULT NULL,
  `plan_type` varchar(255) DEFAULT NULL,
  `enabled_modules` text DEFAULT NULL,
  `invoice_type` varchar(255) DEFAULT NULL,
  `invoice_frequency` varchar(255) DEFAULT NULL,
  `invoice_amount` decimal(10,2) DEFAULT NULL,
  `payment_status` varchar(255) DEFAULT NULL,
  `payment_date` date DEFAULT NULL,
  `transaction_reference` varchar(255) DEFAULT NULL,
  `poc_name` varchar(255) DEFAULT NULL,
  `poc_email` varchar(255) DEFAULT NULL,
  `poc_contact` varchar(255) DEFAULT NULL,
  `support_sla` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `religion_master`
--

CREATE TABLE `religion_master` (
  `id` char(36) NOT NULL,
  `religion_name` varchar(100) NOT NULL,
  `status` enum('Active','Inactive') NOT NULL,
  `display_order` int(11) DEFAULT NULL,
  `created_by` bigint(20) NOT NULL,
  `updated_by` bigint(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `religion_master`
--

INSERT INTO `religion_master` (`id`, `religion_name`, `status`, `display_order`, `created_by`, `updated_by`, `created_at`, `updated_at`, `deleted_at`) VALUES
('1c514aa8-841d-42b7-8868-e634a2eb4ec2', 'Muslim', 'Inactive', NULL, 1, 1, '2026-02-12 11:09:25', '2026-02-12 11:11:14', '2026-02-12 11:11:14'),
('3f8eed43-3f39-4e2f-96c1-4e65f39a1aec', 'Buddhist', 'Active', NULL, 1, NULL, '2026-02-13 08:26:21', '2026-02-15 14:19:23', '2026-02-15 14:19:23'),
('42e2f1c2-5b4a-432f-ac15-f253c3a779b8', 'Other', 'Active', NULL, 1, NULL, '2026-02-15 15:35:08', '2026-02-15 15:35:08', NULL),
('60e97816-bdfc-4fb1-bba4-4f87a16f43db', 'Christian', 'Active', NULL, 1, 1, '2026-02-12 11:09:41', '2026-02-12 11:11:11', '2026-02-12 11:11:11'),
('6146651a-e9f3-47ca-9f5e-9e18d43d0b1c', 'Buddhism', 'Active', NULL, 1, NULL, '2026-02-16 08:07:44', '2026-02-16 08:07:44', NULL),
('6c755b18-a17f-4dd5-82a8-c356ae36f3e7', 'Sikh', 'Inactive', NULL, 1, 1, '2026-02-13 08:25:56', '2026-02-16 08:24:21', '2026-02-16 08:24:21'),
('a134a041-5d01-4628-a755-54d37a915a59', 'Taoism', 'Active', NULL, 1, NULL, '2026-02-15 15:41:36', '2026-02-15 15:41:36', NULL),
('b5fb0fd9-8a0f-407c-a209-0258cb566705', 'Hindu', 'Active', NULL, 1, NULL, '2026-02-12 11:09:01', '2026-02-12 11:09:01', NULL),
('e5d13de8-4f3d-4fbd-8dd1-aa61196eced6', 'Jain', 'Inactive', NULL, 1, NULL, '2026-02-12 11:09:56', '2026-02-12 11:09:56', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('7mfAh4WuZiR3eWk1R9B50VuDDzPG729w6ng3BvJo', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiWmdQcklycGZjR1lZNGNQUENxeXE1YjJVTXNjNFdQTHN2THROU1d1cCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MzA6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9yZWxpZ2lvbiI7czo1OiJyb3V0ZSI7czoxNDoicmVsaWdpb24uaW5kZXgiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX19', 1771229276),
('Fq2e7OtpHK5Xa1vgVagqrzfSwOg3Sq6UmD21Ins3', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiSDJ1c1ZhZGl3anRHVlVIbWZnUFJUSDA0TUcyVU84VFAyN3dBQkFGMCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MzA6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9yZWxpZ2lvbiI7czo1OiJyb3V0ZSI7czoxNDoicmVsaWdpb24uaW5kZXgiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX19', 1771170099),
('wdOP1OiEFy0GeakSXmZ3tjpnQv5ns895Mbd7buyJ', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiSDNCUGd2c3drakgxSVhCVUpwY2M1Ym1yNk1MbElTbTJtdUFuNnBYbCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mzc6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9yZWxpZ2lvbi9jcmVhdGUiO3M6NToicm91dGUiO3M6MTU6InJlbGlnaW9uLmNyZWF0ZSI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1770983607);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `work_status_master`
--

CREATE TABLE `work_status_master` (
  `id` char(36) NOT NULL,
  `work_status_code` varchar(50) NOT NULL,
  `work_status_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('Active','Inactive') NOT NULL DEFAULT 'Active',
  `display_order` int(11) DEFAULT NULL,
  `created_by` varchar(255) DEFAULT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `work_status_master`
--

INSERT INTO `work_status_master` (`id`, `work_status_code`, `work_status_name`, `description`, `status`, `display_order`, `created_by`, `updated_by`, `deleted_at`, `created_at`, `updated_at`) VALUES
('51cf5e07-1721-4d51-8a5c-7f23ba90eb54', 'PRO', 'Probation', 'Probation', 'Inactive', NULL, '1', '1', NULL, '2026-02-13 08:09:25', '2026-02-13 08:09:40'),
('63594616-e989-45d3-9081-e3d351b59cb9', 'RES', 'Resigned', 'Resigned', 'Active', NULL, '1', NULL, '2026-02-15 14:20:28', '2026-02-13 08:07:41', '2026-02-15 14:20:28'),
('b352e8f2-ac2d-43f7-9172-4268463169c5', 'LEV', 'On Leave', 'On Leave', 'Inactive', NULL, '1', '1', '2026-02-13 08:10:28', '2026-02-13 08:07:08', '2026-02-13 08:10:28'),
('b8ad5801-24c9-4ff1-a3d9-df6ef24abad8', 'SUS', 'Suspended', 'Suspended', 'Active', NULL, '1', NULL, NULL, '2026-02-13 08:09:03', '2026-02-13 08:09:03'),
('d5110084-fd6c-4fa2-b6c8-a12963c9d831', 'TER', 'Terminated', 'Terminated', 'Active', NULL, '1', NULL, '2026-02-13 08:10:25', '2026-02-13 08:08:03', '2026-02-13 08:10:25'),
('fe4b96db-1a4f-4fdf-a680-18e30fee6f8e', 'ACT', 'Active', 'Active work status', 'Active', NULL, '1', NULL, NULL, '2026-02-13 08:06:45', '2026-02-13 08:06:45');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `blood_group_master`
--
ALTER TABLE `blood_group_master`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `blood_group_master_blood_group_name_unique` (`blood_group_name`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `department_master`
--
ALTER TABLE `department_master`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `department_master_department_code_unique` (`department_code`),
  ADD UNIQUE KEY `department_master_department_name_unique` (`department_name`);

--
-- Indexes for table `designation_master`
--
ALTER TABLE `designation_master`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `designation_master_designation_code_unique` (`designation_code`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `institutions`
--
ALTER TABLE `institutions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `institutions_code_unique` (`code`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `job_type_master`
--
ALTER TABLE `job_type_master`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `job_type_master_job_type_code_unique` (`job_type_code`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `modules`
--
ALTER TABLE `modules`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `modules_module_label_unique` (`module_label`);

--
-- Indexes for table `organizations`
--
ALTER TABLE `organizations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `religion_master`
--
ALTER TABLE `religion_master`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `religion_master_religion_name_unique` (`religion_name`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- Indexes for table `work_status_master`
--
ALTER TABLE `work_status_master`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `work_status_master_work_status_code_unique` (`work_status_code`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `institutions`
--
ALTER TABLE `institutions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `modules`
--
ALTER TABLE `modules`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `organizations`
--
ALTER TABLE `organizations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
