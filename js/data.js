/**
 * ============================================================================
 * CENTRALIZED PORTFOLIO DATA CONFIGURATION
 * All UI sections, Web Components (<project-card>, <experience-item>,
 * <skill-group>, <cert-badge>), the Medallion Lab, and the Printable Resume
 * are driven directly from PORTFOLIO_DATA.
 * ============================================================================
 */

const PORTFOLIO_DATA = {
  profile: {
    name: "Vamshi Krishna Yegishetty",
    shortName: "Vamshi Krishna",
    initials: "VK",
    role: "Data Engineer",
    headline: "Data Engineer • Lakehouse & Streaming Specialist",
    location: "Hyderabad, India",
    timezone: "IST (UTC+5:30)",
    phone: "+91 8919403214",
    email: "yegishettyvamshi@gmail.com",
    linkedin: "https://www.linkedin.com/in/vamshi-krishna-yegishetty-12616b239",
    linkedinDisplay: "linkedin.com/in/vamshi-krishna-yegishetty-12616b239",
    githubProfile: "https://github.com/vamshi-yegishetty",
    summary:
      "Data Engineer with 2 years of experience building, tuning and monitoring production ETL/ELT pipelines for enterprise retail data (100GB+ daily across heterogeneous sources). Strong in SQL, PySpark and Databricks, with hands-on Azure experience (Event Hubs, Data Factory) and working knowledge of AWS (S3, Redshift). Focused on pipeline performance, cost-efficiency, data quality and fast troubleshooting. Builds reusable, metadata-driven frameworks with validation and reconciliation controls. Databricks Certified Data Engineer Associate and Apache Spark Developer Associate."
  },

  backgroundTokens: [
    "^\\d{4}-\\d{2}-\\d{2}$",
    "[A-Za-z0-9._%+-]+",
    "\\bMERGE\\s+INTO\\b",
    "(?<=batch_id=)\\w+",
    "^s3://[\\w\\-./]+",
    "RANK() OVER",
    "PARTITION BY",
    "write_to_gold()",
    "unionByName",
    "SELECT *",
    "\\s+",
    ".*?",
    "^[A-Z]{2,3}$",
    "Σ",
    "λ",
    "Δ",
    "⋈",
    "π",
    "σ",
    "::",
    "=>",
    "->"
  ],

  metrics: [
    {
      value: "100GB+",
      label: "Daily Enterprise Data",
      subtext: "Batch & streaming retail ingestion"
    },
    {
      value: "30%",
      label: "ETL Runtime Reduction",
      subtext: "Across 12 critical Talend/SSIS jobs"
    },
    {
      value: "100+/sec",
      label: "Real-Time Event Ingestion",
      subtext: "FastAPI → Azure Event Hubs → Spark"
    },
    {
      value: "15%",
      label: "Faster Reporting Delivery",
      subtext: "Business-aligned dimensional models"
    }
  ],

  medallionStages: [
    {
      id: "ingestion",
      step: "01",
      title: "Metadata-Driven Ingestion",
      subtitle: "ADF + Event Hubs + Talend",
      description:
        "Combines config-driven batch onboarding (Azure Data Factory & Talend) with low-latency FastAPI event streaming into Azure Event Hubs (100+ events/sec). New sources onboard via metadata configs rather than hard-coded pipelines.",
      keyPatterns: [
        "Metadata-driven ADF parameterization for GitHub/ADLS historical loads",
        "Azure Event Hubs partitioned ingestion for real-time telemetry",
        "Parallelized Talend/SSIS dependency DAGs cutting batch runtime by 30%"
      ],
      filename: "adf_metadata_config.json",
      code: `{
  "pipeline_name": "pl_metadata_ingest_batch",
  "source_config": {
    "source_type": "HTTP_GITHUB_CSV",
    "target_sink": "abfss://bronze@lakehouse.dfs.core.windows.net/trips/",
    "load_strategy": "INCREMENTAL_BATCH",
    "batch_id_param": "@pipeline().parameters.batch_id",
    "validation_rules": ["not_null:trip_id", "row_count_gt_zero"]
  }
}`
    },
    {
      id: "bronze",
      step: "02",
      title: "Bronze Layer (Raw Landing)",
      subtitle: "Append-Only Delta Lake",
      description:
        "Captures raw batch files and live Event Hub streams into Delta Lake tables with audit metadata (_ingested_at, batch_id, source_file) so raw history remains immutable and safely replayable.",
      keyPatterns: [
        "Unified Structured Streaming + Batch ingestion ('One Big Stream')",
        "Schema enforcement & audit column injection at landing",
        "Idempotent batch_id partitioning for safe reruns"
      ],
      filename: "bronze_stream_ingest.py",
      code: `raw_stream = (
    spark.readStream
    .format("eventhubs")
    .options(**eh_conf)
    .load()
    .select(
        from_json(col("body").cast("string"), trip_schema).alias("data"),
        current_timestamp().alias("_ingested_at")
    )
    .select("data.*", "_ingested_at")
)`
    },
    {
      id: "silver",
      step: "03",
      title: "Silver Layer (Cleansed)",
      subtitle: "Deduplication & Quality Gates",
      description:
        "Enforces strict schemas, handles late-arriving streaming records with watermarks, deduplicates keys, and executes automated validation & reconciliation checks before Gold promotion.",
      keyPatterns: [
        "Watermarking + dropDuplicates() for late-arriving streaming data",
        "Standardized unionByName() across race & sprint session datasets",
        "Automated row-count & null-threshold reconciliation controls"
      ],
      filename: "silver_transform_validate.py",
      code: `silver_trips = (
    bronze_df
    .withWatermark("event_timestamp", "10 minutes")
    .dropDuplicates(["trip_id", "event_timestamp"])
    .filter(col("fare_amount") >= 0)
    .withColumn("processed_ts", current_timestamp())
)`
    },
    {
      id: "gold",
      step: "04",
      title: "Gold Layer (Star Schema)",
      subtitle: "Reusable MERGE & Spark SQL",
      description:
        "Delivers dimensional models (fact & dimension tables) using a reusable write_to_gold Delta MERGE framework and pre-aggregated Spark SQL championship/BI views.",
      keyPatterns: [
        "DRY write_to_gold() helper preserving created_timestamp on insert",
        "Star Schema: dim_races, dim_drivers, dim_constructors, fact_session_results",
        "Spark SQL views with RANK() OVER window functions for instant BI"
      ],
      filename: "write_to_gold_merge.py",
      code: `def write_to_gold(source_df, target_table, merge_keys, update_cols):
    delta_tbl = DeltaTable.forName(spark, target_table)
    cond = " AND ".join([f"target.{k} = source.{k}" for k in merge_keys])
    update_map = {c: f"source.{c}" for c in update_cols}
    update_map["updated_timestamp"] = "current_timestamp()"
    insert_map = {
        **{c: f"source.{c}" for c in source_df.columns},
        "created_timestamp": "current_timestamp()",
        "updated_timestamp": "current_timestamp()"
    }

    (delta_tbl.alias("target")
     .merge(source_df.alias("source"), cond)
     .whenMatchedUpdate(set=update_map)
     .whenNotMatchedInsert(values=insert_map)
     .execute())`
    }
  ],

  playground: {
    sparkSql: {
      id: "spark-sql",
      label: "F1 RANK() OVER Spark SQL",
      filename: "vw_f1_championship_standings.sql",
      description:
        "Analytics-ready serving view built over the Gold star schema (fact_session_results + dim_drivers + dim_constructors) using CTEs, COUNT_IF, and RANK() OVER window functions so BI users query standings directly without writing transformations.",
      code: `CREATE OR REPLACE VIEW gold.vw_driver_standings AS
WITH season_agg AS (
    SELECT
        r.season,
        d.driver_name,
        c.constructor_name,
        d.region,
        SUM(f.points) AS total_points,
        COUNT_IF(f.is_win = true) AS wins,
        COUNT_IF(f.is_podium = true) AS podiums
    FROM gold.fact_session_results f
    INNER JOIN gold.dim_races r
        ON f.race_key = r.race_key
    INNER JOIN gold.dim_drivers d
        ON f.driver_key = d.driver_key
    INNER JOIN gold.dim_constructors c
        ON f.constructor_key = c.constructor_key
    WHERE f.has_points = true
    GROUP BY r.season, d.driver_name, c.constructor_name, d.region
)
SELECT
    season,
    RANK() OVER (
        PARTITION BY season
        ORDER BY total_points DESC, wins DESC
    ) AS championship_rank,
    driver_name,
    constructor_name,
    region,
    total_points,
    wins,
    podiums
FROM season_agg
ORDER BY season DESC, championship_rank ASC;`,
      seasons: {
        "2024": [
          { championship_rank: 1, driver_name: "Max Verstappen", constructor_name: "Red Bull Racing", region: "Europe", total_points: 437, wins: 9, podiums: 14 },
          { championship_rank: 2, driver_name: "Lando Norris", constructor_name: "McLaren", region: "Europe", total_points: 374, wins: 4, podiums: 13 },
          { championship_rank: 3, driver_name: "Charles Leclerc", constructor_name: "Ferrari", region: "Europe", total_points: 356, wins: 3, podiums: 13 },
          { championship_rank: 4, driver_name: "Oscar Piastri", constructor_name: "McLaren", region: "Oceania", total_points: 292, wins: 2, podiums: 8 },
          { championship_rank: 5, driver_name: "Carlos Sainz", constructor_name: "Ferrari", region: "Europe", total_points: 290, wins: 2, podiums: 9 }
        ],
        "2023": [
          { championship_rank: 1, driver_name: "Max Verstappen", constructor_name: "Red Bull Racing", region: "Europe", total_points: 575, wins: 19, podiums: 21 },
          { championship_rank: 2, driver_name: "Sergio Perez", constructor_name: "Red Bull Racing", region: "North America", total_points: 285, wins: 2, podiums: 9 },
          { championship_rank: 3, driver_name: "Lewis Hamilton", constructor_name: "Mercedes", region: "Europe", total_points: 234, wins: 0, podiums: 6 },
          { championship_rank: 4, driver_name: "Fernando Alonso", constructor_name: "Aston Martin", region: "Europe", total_points: 206, wins: 0, podiums: 8 },
          { championship_rank: 5, driver_name: "Charles Leclerc", constructor_name: "Ferrari", region: "Europe", total_points: 206, wins: 0, podiums: 6 }
        ]
      }
    },
    deltaMerge: {
      id: "delta-merge",
      label: "write_to_gold Delta MERGE",
      filename: "utils/write_to_gold.py",
      description:
        "Reusable idempotent Delta MERGE helper shared across all Gold dimension and fact notebooks. Each run accepts a batch_id, upserts matching keys while refreshing updated_timestamp, and inserts new keys while preserving created_timestamp.",
      code: `from delta.tables import DeltaTable
from pyspark.sql.functions import current_timestamp

def write_to_gold(
    spark,
    source_df,
    target_table: str,
    merge_keys: list[str],
    update_cols: list[str],
    batch_id: str
):
    """Idempotent Delta MERGE reused across dim_* and fact_* notebooks."""
    delta_target = DeltaTable.forName(spark, target_table)

    merge_condition = " AND ".join(
        [f"target.{key} = source.{key}" for key in merge_keys]
    )

    update_set = {col: f"source.{col}" for col in update_cols}
    update_set["updated_timestamp"] = "current_timestamp()"
    update_set["batch_id"] = f"'{batch_id}'"

    insert_values = {col: f"source.{col}" for col in source_df.columns}
    insert_values["created_timestamp"] = "current_timestamp()"
    insert_values["updated_timestamp"] = "current_timestamp()"
    insert_values["batch_id"] = f"'{batch_id}'"

    (
        delta_target.alias("target")
        .merge(source_df.alias("source"), merge_condition)
        .whenMatchedUpdate(set=update_set)
        .whenNotMatchedInsert(values=insert_values)
        .execute()
    )`,
      batches: {
        "batch_2024_r22": {
          targetTable: "gold.fact_session_results",
          mergeKeys: "season, round, driver_id, session_type",
          stats: { rowsRead: 40, matchedUpdated: 18, newlyInserted: 22, durationSec: "1.42s" },
          rows: [
            { key: "2024 | R22 | VER | RACE", op: "UPDATE", points: 10, created_ts: "2024-11-24 08:15:02 (preserved)", updated_ts: "2024-11-24 09:40:11 (refreshed)" },
            { key: "2024 | R22 | RUS | RACE", op: "UPDATE", points: 25, created_ts: "2024-11-24 08:15:02 (preserved)", updated_ts: "2024-11-24 09:40:11 (refreshed)" },
            { key: "2024 | R22 | HAM | RACE", op: "INSERT", points: 18, created_ts: "2024-11-24 09:40:11 (new)", updated_ts: "2024-11-24 09:40:11 (new)" },
            { key: "2024 | R22 | SAI | RACE", op: "INSERT", points: 15, created_ts: "2024-11-24 09:40:11 (new)", updated_ts: "2024-11-24 09:40:11 (new)" }
          ]
        },
        "batch_2024_r23_rerun": {
          targetTable: "gold.dim_drivers",
          mergeKeys: "driver_id",
          stats: { rowsRead: 20, matchedUpdated: 20, newlyInserted: 0, durationSec: "0.84s (Idempotent Rerun)" },
          rows: [
            { key: "driver_id=max_verstappen", op: "UPDATE", points: "N/A", created_ts: "2024-03-01 06:00:00 (preserved)", updated_ts: "2024-12-01 10:12:04 (refreshed)" },
            { key: "driver_id=lando_norris", op: "UPDATE", points: "N/A", created_ts: "2024-03-01 06:00:00 (preserved)", updated_ts: "2024-12-01 10:12:04 (refreshed)" },
            { key: "driver_id=charles_leclerc", op: "UPDATE", points: "N/A", created_ts: "2024-03-01 06:00:00 (preserved)", updated_ts: "2024-12-01 10:12:04 (refreshed)" }
          ]
        }
      }
    }
  },

  projects: [
    {
      id: "uber-streaming-lakehouse",
      title: "Uber Rides Streaming & Real-Time Analytics Pipeline",
      category: "Streaming & Real-Time",
      status: "In Progress",
      githubUrl: "https://github.com/vamshi-yegishetty/uber-rides-azure-lakehouse",
      diagramUrl: "#diagram-uber-streaming-lakehouse",
      summary:
        "End-to-end real-time streaming and batch Lakehouse platform on Azure combining FastAPI live telemetry (100+ events/sec) with metadata-driven historical ADLS ingestion.",
      metrics: ["100+ Events/Sec", "Unified Batch + Stream", "Delta Medallion"],
      techStack: ["Azure Event Hubs", "Databricks", "PySpark Streaming", "ADF", "Delta Lake", "FastAPI"],
      architectureFlow: "FastAPI / GitHub → Event Hubs & ADF → ADLS Bronze → PySpark Silver → Delta Gold",
      diagramNodes: [
        { step: "01", title: "FastAPI Producer & GitHub", role: "100+ events/sec live + historical CSVs", layer: "Source" },
        { step: "02", title: "Azure Event Hubs & ADF", role: "Streaming bus + metadata-driven bulk load", layer: "Ingest" },
        { step: "03", title: "ADLS Gen2 + Delta Bronze", role: "Unified 'One Big Stream' raw landing", layer: "Bronze" },
        { step: "04", title: "PySpark Structured Streaming", role: "Schema check, dedup & late-arrival watermark", layer: "Silver" },
        { step: "05", title: "Curated Delta Gold Tables", role: "Ride & trip analytics ready for BI", layer: "Gold" }
      ],
      highlights: [
        "Designed and built an end-to-end real-time streaming and analytics platform on Azure, combining batch and streaming ingestion into a single Lakehouse for ride and trip analytics.",
        "Built a metadata-driven ADF framework that bulk-loads historical data from GitHub-hosted sources into ADLS, so new sources onboard through configuration instead of new pipelines.",
        "Streamed live events from a FastAPI web application into Azure Event Hubs, handling 100+ events/sec with low-latency ingestion.",
        "Developed PySpark Structured Streaming jobs on Databricks that merge Event Hubs streams and batch loads into one unified stream ('one big stream'), with schema enforcement, deduplication, and late-arriving data handling.",
        "Implemented a medallion architecture (Bronze, Silver, Gold) on Delta Lake, moving raw data through cleansing and validation into curated analytical tables."
      ]
    },
    {
      id: "f1-lakehouse-databricks",
      title: "Formula 1 Lakehouse: Incremental Medallion Pipeline",
      category: "Lakehouse & Batch",
      status: "Completed",
      githubUrl: "https://github.com/vamshi-yegishetty/f1-databricks-medallion-lakehouse",
      diagramUrl: "#diagram-f1-lakehouse-databricks",
      summary:
        "Idempotent batch-driven medallion pipeline on Databricks featuring a reusable write_to_gold Delta MERGE framework, Star Schema modeling, and Spark SQL championship views.",
      metrics: ["Idempotent batch_id", "DRY Delta MERGE", "Star Schema + Window SQL"],
      techStack: ["PySpark", "Databricks", "Delta Lake", "Spark SQL", "Dimensional Modeling"],
      architectureFlow: "Raw F1 Feeds → Bronze (batch_id) → Silver Cleansed → Gold Star Schema & SQL Views",
      diagramNodes: [
        { step: "01", title: "Parameterized batch_id", role: "Incremental isolated slice ingestion", layer: "Control" },
        { step: "02", title: "Bronze Delta Tables", role: "Raw race, sprint, driver & constructor feeds", layer: "Bronze" },
        { step: "03", title: "Silver Transformation", role: "unionByName + derived win/podium/points flags", layer: "Silver" },
        { step: "04", title: "write_to_gold() MERGE", role: "DRY upsert preserving created_timestamp", layer: "Gold" },
        { step: "05", title: "Spark SQL Standings Views", role: "CTEs, COUNT_IF & RANK() OVER window views", layer: "Serving" }
      ],
      highlights: [
        "Incremental, idempotent processing: Engineered batch-driven incremental loads across bronze → silver → gold medallion layers on Delta Lake. Each notebook takes a batch_id parameter and processes only that batch, so reruns are safe and the whole dataset is never reprocessed.",
        "Reusable Delta MERGE framework: Built a shared write_to_gold helper that upserts into gold tables using configurable merge keys and update-column lists. It preserves created_timestamp on insert and refreshes updated_timestamp on update, and it is reused across all dimension and fact notebooks, keeping the code DRY.",
        "Star-schema gold layer: Modeled dim_races, dim_drivers, dim_constructors, and fact_session_results (grain: season, round, constructor, driver, session type). Unified race and sprint results with unionByName and a session_type flag, derived is_win, is_podium, and has_points flags, and enriched dimensions with a curated nationality-to-region reference table.",
        "Analytics-ready serving layer in Spark SQL: Created driver and constructor standings views using CTEs, JOINs, COUNT_IF, and RANK() OVER (PARTITION BY season ORDER BY points, wins) window functions, so BI users can query championship tables by season directly without writing transformations."
      ]
    },
    {
      id: "ecommerce-analytics-case-study",
      title: "E-Commerce Growth & Conversion Funnel Case Study",
      category: "Analytics & SQL",
      status: "Completed",
      githubUrl: "https://github.com/vamshi-yegishetty/ecommerce-sql-funnel-analytics",
      diagramUrl: "#diagram-ecommerce-analytics-case-study",
      summary:
        "Advanced SQL conversion funnel modeling, paid vs. organic traffic ROI optimization, and high-value customer retention cohort analysis for executive growth strategy.",
      metrics: ["End-to-End SQL Funnels", "Channel ROI Tuning", "Retention & Cross-Sell"],
      techStack: ["Advanced SQL", "PostgreSQL", "Funnel Analytics", "Cohort Modeling", "BI Reporting"],
      architectureFlow: "Web Traffic & Orders → SQL Funnel CTEs → Channel ROI & Retention Marts",
      diagramNodes: [
        { step: "01", title: "Web Traffic & Order Logs", role: "Paid & organic sessions, clicks, returns", layer: "Source" },
        { step: "02", title: "Channel Attribution SQL", role: "Volume vs. conversion ROI evaluation", layer: "Model" },
        { step: "03", title: "Conversion Funnel CTEs", role: "Page-level drop-off & landing efficiency", layer: "Funnel" },
        { step: "04", title: "Product & User Cohorts", role: "Cross-sell, return rates & LTV segments", layer: "Insights" },
        { step: "05", title: "Investor Growth Narrative", role: "Executive KPI summary & bidding strategy", layer: "Serving" }
      ],
      highlights: [
        "Traffic & Channel Optimization: Analyzed web traffic sources to evaluate volume against conversion performance, fine-tuning bidding strategies to maximize ROI across paid and organic channels.",
        "Website Measurement & Testing: Designed advanced SQL queries to construct end-to-end conversion funnels and evaluate page-level engagement, enhancing landing page efficiency and customer purchase journeys.",
        "Product & User-Level Analysis: Evaluated product sales trends, cross-selling behaviors, and return metrics to uphold quality standards, while pinpointing high-value recurring customers to build a cohesive growth narrative for investor presentations."
      ]
    }
  ],

  experience: [
    {
      role: "Data Engineer",
      company: "LTM",
      location: "Hyderabad, India",
      period: "Feb 2025 – Present",
      badge: "Current Role • 100GB+ Daily Scale",
      achievements: [
        "Designed, built and maintained enterprise ETL pipelines in Talend for daily batch ingestion, integrating 100GB+ data from heterogeneous source systems.",
        "Reduced runtime of 12 critical Talend/SSIS batch jobs by 30% through dependency re-ordering, parallelism and query tuning, meeting the daily SLA.",
        "Monitored production pipelines and troubleshoot failures; performed incident triage and root cause analysis on data discrepancies to protect downstream data integrity.",
        "Implemented data quality, validation and reconciliation controls so downstream data stays accurate, complete and consistent.",
        "Used AWS S3 as the data lake and Amazon Redshift as the warehouse to enable scalable downstream analytics.",
        "Partnered with data producers, consumers, architects and stakeholders to translate business requirements into data models, accelerating reporting delivery by 15%.",
        "Documented data workflows, data models and operating procedures for internal stakeholders, enabling accurate, on-time data delivery for business decisions."
      ],
      tags: ["Talend", "SSIS", "AWS S3", "Amazon Redshift", "SQL", "Performance Tuning", "Data Quality"]
    }
  ],

  skillGroups: [
    {
      category: "Processing & Platforms",
      icon: "⚡",
      skills: ["Apache Spark (DataFrames, RDDs, partitioning)", "PySpark", "Databricks", "Delta Lake", "Lakehouse architecture"]
    },
    {
      category: "Languages",
      icon: "⌘",
      skills: ["SQL (PostgreSQL, MySQL, SQL Server)", "Python", "PySpark"]
    },
    {
      category: "Cloud",
      icon: "☁",
      skills: ["Azure (Event Hubs, Data Factory)", "AWS (S3, Redshift)"]
    },
    {
      category: "ETL/ELT & Orchestration",
      icon: "⇄",
      skills: ["Talend", "SSIS", "Azure Data Factory", "Apache Airflow", "Metadata-driven frameworks"]
    },
    {
      category: "Engineering Practices",
      icon: "✓",
      skills: ["Git", "Data quality checks", "Validation and reconciliation"]
    },
    {
      category: "Delivery",
      icon: "◈",
      skills: ["Dimensional modeling", "Data warehousing", "Agile/Scrum", "Incident triage", "Root cause analysis", "Documentation"]
    }
  ],

  certifications: [
    {
      title: "Databricks Certified Data Engineer Associate",
      issuer: "Databricks",
      code: "DE-ASSOC"
    },
    {
      title: "Databricks Certified Associate Developer for Apache Spark",
      issuer: "Databricks",
      code: "SPARK-DEV"
    },
    {
      title: "Oracle Certified Associate: Java Programmer",
      issuer: "Oracle",
      code: "OCA-JAVA"
    }
  ],

  education: {
    degree: "B.Tech, Computer Science",
    institution: "Mahatma Gandhi Institute of Technology",
    period: "2020–2024",
    cgpa: "CGPA 7.80/10"
  }
};

window.PORTFOLIO_DATA = PORTFOLIO_DATA;
