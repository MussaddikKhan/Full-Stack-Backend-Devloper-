package dev.prepare.exercises;

import jakarta.validation.constraints.Min;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Profile;
import org.springframework.validation.annotation.Validated;

import static org.assertj.core.api.Assertions.assertThat;

class BootTest {
    record Limit(int days) {}

    @AutoConfiguration
    static class DefaultPolicy {
        @Bean
        @ConditionalOnMissingBean(Limit.class)
        Limit defaultLimit() { return new Limit(14); }
    }

    @Test
    void backOff() {
        var runner = new ApplicationContextRunner()
                .withConfiguration(AutoConfigurations.of(DefaultPolicy.class));
        runner.run(ctx -> assertThat(ctx.getBean(Limit.class).days()).isEqualTo(14));
        runner.withBean(Limit.class, () -> new Limit(7)).run(ctx -> {
            assertThat(ctx).hasSingleBean(Limit.class);
            assertThat(ctx.getBean(Limit.class).days()).isEqualTo(7);
        });
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Branch {
        @Bean @Profile("campus")
        Limit campusLimit() { return new Limit(21); }
    }

    @Test
    void profile() {
        var runner = new ApplicationContextRunner().withUserConfiguration(Branch.class);
        runner.run(ctx -> assertThat(ctx).doesNotHaveBean(Limit.class));
        runner.withPropertyValues("spring.profiles.active=campus")
              .run(ctx -> assertThat(ctx.getBean(Limit.class).days()).isEqualTo(21));
    }

    @Validated
    @ConfigurationProperties("library")
    record Settings(@Min(1) int loanDays) {}

    @TestConfiguration(proxyBeanMethods = false)
    @EnableConfigurationProperties(Settings.class)
    static class SettingsConfig {}

    @Test
    void invalidDuration() {
        var runner = new ApplicationContextRunner().withUserConfiguration(SettingsConfig.class);
        runner.withPropertyValues("library.loan-days=7")
              .run(ctx -> assertThat(ctx.getBean(Settings.class).loanDays()).isEqualTo(7));
        runner.withPropertyValues("library.loan-days=0").run(ctx -> {
            assertThat(ctx).hasFailed();
            assertThat(ctx.getStartupFailure()).hasStackTraceContaining("loanDays");
        });
    }
}
